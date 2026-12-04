import type { ClinicalAlertType } from '@/data/models/chat'
import { glucoseRepository } from '@/data/repository/glucoseRepository'
import { medsRepository } from '@/data/repository/medsRepository'

export type DivaVoiceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error'

export interface DivaLocaleOption {
  code: string
  label: string
}

export const DIVA_VOICE_LOCALES: DivaLocaleOption[] = [
  { code: 'en-IN', label: 'en-IN' },
  { code: 'en-US', label: 'en-US' },
  { code: 'ta-IN', label: 'ta-IN' },
]

interface BrowserSpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean
  length: number
  [index: number]: BrowserSpeechRecognitionAlternative
}

interface BrowserSpeechRecognitionResultList {
  length: number
  [index: number]: BrowserSpeechRecognitionResult
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number
  results: BrowserSpeechRecognitionResultList
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string
  message?: string
}

export interface BrowserSpeechRecognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  onstart: (() => void) | null
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null
}

export function createDivaSpeechRecognition(lang: string): BrowserSpeechRecognition | null {
  const Ctor = getSpeechRecognitionCtor()
  if (!Ctor) return null
  const rec = new Ctor()
  rec.lang = lang
  rec.interimResults = true
  rec.continuous = false
  rec.maxAlternatives = 1
  return rec
}

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  return (
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

let sharedUnlockAudioCtx: AudioContext | null = null
let speechEngineUnlocked = false

/**
 * Unlocks Web Audio and WebKit speechSynthesis synchronously inside a user tap/click gesture.
 * Required on iOS Safari & iOS PWAs so async TTS playback after API calls remains audible.
 */
export function unlockDivaAudio(): void {
  if (typeof window === 'undefined') return

  try {
    const AudioCtxCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (AudioCtxCtor) {
      if (!sharedUnlockAudioCtx || sharedUnlockAudioCtx.state === 'closed') {
        sharedUnlockAudioCtx = new AudioCtxCtor()
      }
      if (sharedUnlockAudioCtx.state === 'suspended') {
        void sharedUnlockAudioCtx.resume().catch(() => {})
      }
      const buffer = sharedUnlockAudioCtx.createBuffer(1, 1, 22050)
      const source = sharedUnlockAudioCtx.createBufferSource()
      source.buffer = buffer
      source.connect(sharedUnlockAudioCtx.destination)
      source.start(0)
    }
  } catch {
    // Ignore AudioContext unlock issues
  }

  if ('speechSynthesis' in window) {
    try {
      const synth = window.speechSynthesis
      synth.resume()
      if (!speechEngineUnlocked) {
        const primer = new SpeechSynthesisUtterance(' ')
        primer.volume = 0
        primer.rate = 10
        primer.pitch = 1
        primer.onend = () => {
          speechEngineUnlocked = true
        }
        primer.onerror = () => {
          speechEngineUnlocked = true
        }
        synth.speak(primer)
        speechEngineUnlocked = true
      }
    } catch {
      // Ignore primer errors
    }
  }
}

export async function startMicRmsMonitor(
  onRms: (level: number) => void,
): Promise<() => void> {
  if (typeof navigator === 'undefined') {
    return () => {}
  }

  // On iOS Safari / PWA, concurrent getUserMedia hijacks AVAudioSession alongside SpeechRecognition
  // and routes subsequent TTS silently/to earpiece. Use lightweight synthetic RMS ripples on iOS.
  if (isIosDevice() || !navigator.mediaDevices?.getUserMedia) {
    let phase = 0
    const timer = window.setInterval(() => {
      phase += 0.45
      onRms(0.22 + Math.abs(Math.sin(phase)) * 0.48)
    }, 85)
    return () => {
      window.clearInterval(timer)
    }
  }

  let stopped = false
  let rafId = 0
  let stream: MediaStream | null = null
  let audioCtx: AudioContext | null = null

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    })
    if (stopped) {
      stream.getTracks().forEach((t) => t.stop())
      return () => {}
    }

    const AudioCtxCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtxCtor) {
      stream.getTracks().forEach((t) => t.stop())
      return () => {}
    }

    audioCtx = new AudioCtxCtor()
    const source = audioCtx.createMediaStreamSource(stream)
    const analyser = audioCtx.createAnalyser()
    analyser.fftSize = 256
    source.connect(analyser)

    const buffer = new Uint8Array(analyser.frequencyBinCount)
    const tick = () => {
      if (stopped) return
      analyser.getByteTimeDomainData(buffer)
      let sum = 0
      for (let i = 0; i < buffer.length; i += 1) {
        const centered = (buffer[i] - 128) / 128
        sum += centered * centered
      }
      const rms = Math.sqrt(sum / buffer.length)
      onRms(Math.min(1, Math.max(0.08, rms * 3.8)))
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
  } catch {
    return () => {}
  }

  return () => {
    stopped = true
    if (rafId) cancelAnimationFrame(rafId)
    stream?.getTracks().forEach((t) => t.stop())
    void audioCtx?.close().catch(() => {})
  }
}

export function cleanTextForSpeech(rawText: string): string {
  return rawText
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/[*_`#>]/g, ' ')
    .replace(/•/g, ', ')
    .replace(/mg\/dL/gi, 'milligrams per deciliter')
    .replace(/\s+/g, ' ')
    .trim()
}

let activeUtterance: SpeechSynthesisUtterance | null = null
let activeSpeechSessionId = 0
let activeScheduleTimer: number | null = null
let activeSafetyTimer: number | null = null

export function stopDivaSpeech(): void {
  activeSpeechSessionId += 1
  if (activeScheduleTimer !== null) {
    window.clearTimeout(activeScheduleTimer)
    activeScheduleTimer = null
  }
  if (activeSafetyTimer !== null) {
    window.clearTimeout(activeSafetyTimer)
    activeSafetyTimer = null
  }
  activeUtterance = null
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

function splitSpeechChunks(text: string, maxLen = 190): string[] {
  if (text.length <= maxLen) return [text]
  const sentences = text.split(/(?<=[.!?])\s+/)
  const chunks: string[] = []
  let current = ''
  for (const sentence of sentences) {
    if (!sentence) continue
    if ((current + ' ' + sentence).trim().length <= maxLen) {
      current = (current + ' ' + sentence).trim()
    } else {
      if (current) chunks.push(current)
      current = sentence
    }
  }
  if (current) chunks.push(current)
  return chunks.length > 0 ? chunks : [text]
}

export function speakDivaText(
  rawText: string,
  lang: string,
  callbacks: {
    onStart?: () => void
    onWordPulse?: () => void
    onEnd?: () => void
    onError?: () => void
  },
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks.onEnd?.()
    return
  }

  const spoken = cleanTextForSpeech(rawText)
  if (!spoken) {
    callbacks.onEnd?.()
    return
  }

  const synth = window.speechSynthesis
  const wasBusy = synth.speaking || synth.pending
  stopDivaSpeech()
  const sessionId = activeSpeechSessionId

  const chunks = splitSpeechChunks(spoken)
  const voices = synth.getVoices()
  const langPrefix = lang.split('-')[0].toLowerCase()
  const preferredVoice = isIosDevice()
    ? voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase() && v.localService) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && v.localService) ??
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
      null
    : voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
      voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith(langPrefix) &&
          /female|aria|jenny|samantha|heera|neerja|google|natural/i.test(v.name),
      ) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ??
      null

  let chunkIdx = 0
  let startedNotified = false

  const speakNextChunk = () => {
    if (sessionId !== activeSpeechSessionId) return
    if (chunkIdx >= chunks.length) {
      activeUtterance = null
      callbacks.onEnd?.()
      return
    }

    const chunkText = chunks[chunkIdx]
    chunkIdx += 1

    const utterance = new SpeechSynthesisUtterance(chunkText)
    utterance.lang = lang
    utterance.volume = 1.0
    utterance.rate = 1.0
    utterance.pitch = 1.0
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }
    activeUtterance = utterance

    // Clear safety guard in case iOS skips onend
    if (activeSafetyTimer !== null) {
      window.clearTimeout(activeSafetyTimer)
    }
    const estimatedMs = Math.max(4500, chunkText.length * 110)
    activeSafetyTimer = window.setTimeout(() => {
      if (sessionId !== activeSpeechSessionId) return
      if (activeUtterance === utterance) {
        speakNextChunk()
      }
    }, estimatedMs)

    utterance.onstart = () => {
      if (sessionId !== activeSpeechSessionId) return
      if (!startedNotified) {
        startedNotified = true
        callbacks.onStart?.()
      }
    }
    utterance.onboundary = () => {
      if (sessionId !== activeSpeechSessionId) return
      callbacks.onWordPulse?.()
    }
    utterance.onend = () => {
      if (sessionId !== activeSpeechSessionId) return
      if (activeSafetyTimer !== null) {
        window.clearTimeout(activeSafetyTimer)
        activeSafetyTimer = null
      }
      speakNextChunk()
    }
    utterance.onerror = () => {
      if (sessionId !== activeSpeechSessionId) return
      if (activeSafetyTimer !== null) {
        window.clearTimeout(activeSafetyTimer)
        activeSafetyTimer = null
      }
      activeUtterance = null
      callbacks.onError?.()
    }

    if (!startedNotified) {
      startedNotified = true
      callbacks.onStart?.()
    }
    synth.speak(utterance)
    synth.resume()
  }

  // On iOS WebKit, cancelling and speaking on the same tick drops the new utterance.
  if (wasBusy) {
    activeScheduleTimer = window.setTimeout(() => {
      activeScheduleTimer = null
      speakNextChunk()
    }, 80)
  } else {
    speakNextChunk()
  }
}

export type VoiceActionOutcome =
  | { handled: false }
  | {
      handled: true
      displayReply: string
      spokenReply: string
      alertType: ClinicalAlertType
    }

function formatTodayIso(): string {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function formatClock12(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function isMedicationScheduleIntent(lower: string): boolean {
  const hasTrigger =
    lower.includes('remind') ||
    lower.includes('alarm') ||
    lower.includes('schedule') ||
    lower.includes('set a ') ||
    lower.startsWith('set ')
  const hasMedContext =
    lower.includes('med') ||
    lower.includes('tablet') ||
    lower.includes('pill') ||
    lower.includes('capsule') ||
    lower.includes('insulin') ||
    lower.includes('dose') ||
    lower.includes('metformin') ||
    lower.includes('glimepiride') ||
    lower.includes('take ') ||
    lower.includes('to take')
  const hasTime =
    /\b(?:at\s+)?\d{1,2}(?:[:.]\d{2})?\s*(?:a\.?m\.?|p\.?m\.?|o'?clock)\b/i.test(lower) ||
    /\b(?:in|after)\s+\d{1,3}\s*(?:minutes?|mins?)\b/i.test(lower)
  return (
    hasTrigger &&
    (hasMedContext || (hasTime && !lower.includes('glucose') && !lower.includes('sugar')))
  )
}

function isGlucoseLogIntent(lower: string): boolean {
  const isQuestion =
    lower.startsWith('what') ||
    lower.startsWith('why') ||
    lower.startsWith('how') ||
    lower.startsWith('when') ||
    lower.includes('what to do') ||
    lower.includes('should i') ||
    lower.includes('normal range')

  const hasExplicitVerb =
    lower.includes('log ') ||
    lower.includes('record ') ||
    lower.includes('save ') ||
    lower.includes('add ') ||
    lower.includes('enter ') ||
    lower.includes('update ')

  if (isQuestion && !hasExplicitVerb) return false

  const hasSugarWord =
    lower.includes('glucose') ||
    lower.includes('blood sugar') ||
    lower.includes('sugar') ||
    lower.includes('sarkarai') ||
    lower.includes('sarkkarai') ||
    lower.includes('reading')

  const hasDeclarative =
    hasExplicitVerb ||
    lower.includes('my sugar is') ||
    lower.includes('my blood sugar is') ||
    lower.includes('my glucose is') ||
    lower.includes('sugar is') ||
    lower.includes('glucose is') ||
    lower.includes('sugar level') ||
    lower.includes('en sarkarai') ||
    lower.includes('fasting sugar') ||
    lower.includes('post meal sugar')

  return hasSugarWord && hasDeclarative && /\b\d{2,3}(?:\.\d+)?\b/.test(lower)
}

function parseScheduleTime(lower: string): {
  targetDate: Date
  displayTime: string
  matchedText: string
} | null {
  const relMatch = lower.match(/\b(?:in|after)\s+(\d{1,3})\s*(?:minutes?|mins?)\b/i)
  if (relMatch) {
    const mins = Math.min(720, Math.max(1, Number(relMatch[1]) || 5))
    const targetDate = new Date(Date.now() + mins * 60_000)
    return {
      targetDate,
      displayTime: formatClock12(targetDate),
      matchedText: relMatch[0],
    }
  }

  const timeRegex = /(?:at\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?|o'?clock)?/gi
  let match: RegExpExecArray | null = timeRegex.exec(lower)
  while (match !== null) {
    const rawHour = Number(match[1])
    const rawMin = match[2] ? Number(match[2]) : 0
    const amPmRaw = match[3]?.replace(/\./g, '').toLowerCase() ?? ''
    const hasContext =
      Boolean(amPmRaw) || Boolean(match[2]) || lower.includes(`at ${match[1]}`)

    if (hasContext && rawHour <= 23 && rawMin <= 59) {
      let hour24 = rawHour
      if (amPmRaw === 'pm' && rawHour >= 1 && rawHour <= 11) {
        hour24 = rawHour + 12
      } else if (amPmRaw === 'am' && rawHour === 12) {
        hour24 = 0
      } else if (
        !amPmRaw &&
        rawHour >= 1 &&
        rawHour <= 12 &&
        (lower.includes('night') || lower.includes('evening') || lower.includes('dinner'))
      ) {
        if (rawHour < 12) hour24 = rawHour + 12
      }

      const targetDate = new Date()
      targetDate.setHours(hour24, rawMin, 0, 0)
      if (targetDate.getTime() <= Date.now() + 5000) {
        targetDate.setDate(targetDate.getDate() + 1)
      }
      return {
        targetDate,
        displayTime: formatClock12(targetDate),
        matchedText: match[0],
      }
    }
    match = timeRegex.exec(lower)
  }

  return null
}

function extractMedicationName(originalText: string, matchedTimeSpan: string): string {
  let cleaned = originalText
  if (matchedTimeSpan) {
    cleaned = cleaned.replace(new RegExp(matchedTimeSpan.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), ' ')
  }
  cleaned = cleaned
    .replace(/\b\d+(?:\.\d+)?\s*(?:mg|ml|mcg|g|units?|tablets?|capsules?|drops?)\b/gi, ' ')
    .replace(/\b(before|after|with)\s+(meal|food|breakfast|lunch|dinner)\b/gi, ' ')
    .replace(/\b(at\s+bedtime|bedtime|empty\s+stomach|from\s+now|daily|every\s+day)\b/gi, ' ')
    .replace(/^(please\s+)?(hey\s+diva|diva|hey\s+jarvis|dr\.?\s*jarvis|jarvis)?\s*,?\s*/i, '')
    .replace(
      /\b(set|schedule|create|add|please|me|an|a|the|to|for|take|have|my|medication|medicine|tablet|pill|capsule|alarm|reminder|on|at)\b/gi,
      ' ',
    )
    .replace(/\s{2,}/g, ' ')
    .trim()

  if (cleaned.length < 2) return 'Daily Medication'

  return cleaned
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export async function tryExecuteDivaVoiceCommand(
  utterance: string,
): Promise<VoiceActionOutcome> {
  const text = utterance.trim()
  if (!text) return { handled: false }
  const lower = text.toLowerCase()

  if (isMedicationScheduleIntent(lower)) {
    const parsed = parseScheduleTime(lower)
    if (!parsed) {
      const msg =
        "Sure! What time should I set the medication alarm for? Say something like: 'Remind me to take Metformin at 8 PM'."
      return { handled: true, displayReply: msg, spokenReply: msg, alertType: 'none' }
    }

    const mealTiming =
      lower.includes('before meal') ||
      lower.includes('before food') ||
      lower.includes('before breakfast') ||
      lower.includes('before lunch') ||
      lower.includes('before dinner')
        ? 'Before Meal'
        : lower.includes('with meal') || lower.includes('with food')
          ? 'With Meal'
          : lower.includes('bedtime') || lower.includes('before sleep')
            ? 'At Bedtime'
            : lower.includes('empty stomach')
              ? 'Empty Stomach'
              : 'After Meal'

    const doseMatch = text.match(
      /\b(\d+(?:\.\d+)?\s*(?:mg|ml|mcg|g|units?|tablets?|capsules?|drops?))\b/i,
    )
    const extractedDose = doseMatch?.[1]?.trim() || 'Prescribed Dose'
    const medName = extractMedicationName(text, parsed.matchedText)
    const todayDisplay = formatDisplayDate(parsed.targetDate)

    const res = await medsRepository.addMedication({
      name: medName,
      dose: extractedDose,
      reminder_time: parsed.displayTime,
      reminder_date: todayDisplay,
      timing: mealTiming,
      frequency: 'Daily',
      notes: 'Scheduled hands-free via DIVA Voice Assistant',
    })

    if (!res.ok) {
      const errMsg = "I couldn't schedule that medication reminder right now. Please try again."
      return { handled: true, displayReply: errMsg, spokenReply: errMsg, alertType: 'none' }
    }

    const finalName = res.data.name?.trim() || medName
    const finalDose = res.data.dose?.trim() || extractedDose
    const displayReply =
      `**Medication Alarm Scheduled via Voice**\n` +
      `• **Medicine:** ${finalName} (${finalDose})\n` +
      `• **Alarm Time:** ${parsed.displayTime} • ${todayDisplay}\n` +
      `• **Meal Timing:** ${mealTiming}`
    const spokenReply = `Medication alarm scheduled for ${finalName} at ${parsed.displayTime}, ${mealTiming}.`
    return { handled: true, displayReply, spokenReply, alertType: 'none' }
  }

  if (isGlucoseLogIntent(lower)) {
    const numMatch = lower.match(/\b(\d{2,3}(?:\.\d+)?)\b/)
    const valueFloat = numMatch?.[1] ? Number(numMatch[1]) : NaN
    if (!Number.isFinite(valueFloat) || valueFloat < 40 || valueFloat > 600) {
      const msg =
        "Please specify a valid blood glucose reading between 40 and 600 mg/dL, for example: 'Log my fasting glucose 115'."
      return { handled: true, displayReply: msg, spokenReply: msg, alertType: 'none' }
    }

    const readingType =
      lower.includes('fasting') ||
      lower.includes('before breakfast') ||
      lower.includes('kalaila') ||
      lower.includes('kaalaila') ||
      lower.includes('empty stomach')
        ? 'Fasting'
        : lower.includes('post') ||
            lower.includes('after meal') ||
            lower.includes('after lunch') ||
            lower.includes('after dinner') ||
            lower.includes('after breakfast') ||
            lower.includes('after food')
          ? 'Post-Meal'
          : lower.includes('bedtime') ||
              lower.includes('before sleep') ||
              lower.includes('night') ||
              lower.includes('rathiri')
            ? 'Bedtime'
            : 'Random'

    const nowTime = formatClock12(new Date())
    const res = await glucoseRepository.logGlucose({
      reading_value: valueFloat,
      reading_type: readingType,
      reading_date: formatTodayIso(),
      reading_time: nowTime,
      notes: 'Logged hands-free via DIVA Voice Assistant',
    })

    if (!res.ok) {
      const errMsg = "I couldn't save your blood sugar reading right now. Please try again."
      return { handled: true, displayReply: errMsg, spokenReply: errMsg, alertType: 'none' }
    }

    const valInt = Math.round(valueFloat)
    let alertType: ClinicalAlertType = 'none'
    let advice = '**In Healthy Range:** Great job staying consistent with your DiaWell check-ins!'
    let spokenAdvice = 'Great job, this reading is in a healthy range.'

    if (valInt < 70) {
      alertType = 'hypoglycemia_warning'
      advice =
        '**Low Blood Sugar Alert (< 70 mg/dL):** Take 15g fast-acting carbs (half cup fruit juice or 3 glucose tablets) immediately and recheck in 15 minutes.'
      spokenAdvice = `Warning: ${valInt} milligrams per deciliter is dangerously low. Have 15 grams of fast-acting carbs right away and recheck in 15 minutes.`
    } else if (valInt > 180) {
      alertType = 'hyperglycemia_warning'
      advice =
        '**Elevated Glucose Warning (> 180 mg/dL):** Hydrate with water and take a gentle 15-minute walk if safe. Avoid high-sugar foods.'
      spokenAdvice = `Caution: ${valInt} milligrams per deciliter is elevated. Drink water and take a gentle 15-minute walk if safe.`
    }

    const displayReply =
      `**Blood Glucose Logged via Voice**\n` +
      `• **Reading:** ${valInt} mg/dL (${readingType})\n` +
      `• **Time:** Today, ${nowTime}\n\n${advice}`
    const spokenReply = `Logged your ${readingType} blood sugar reading of ${valInt} milligrams per deciliter. ${spokenAdvice}`
    return { handled: true, displayReply, spokenReply, alertType }
  }

  return { handled: false }
}

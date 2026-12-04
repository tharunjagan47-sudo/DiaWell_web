import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  ChatHistoryMessage,
  ChatMessage,
  ChatPatientContext,
  ClinicalAlertType,
  NutritionMetricBadge,
} from '@/data/models/chat'
import { chatRepository } from '@/data/repository/chatRepository'
import { homeRepository } from '@/data/repository/homeRepository'
import { ChatContext, type ChatContextValue } from '@/store/chatContextObject'
import {
  cleanTextForSpeech,
  createDivaSpeechRecognition,
  DIVA_VOICE_LOCALES,
  isSpeechRecognitionSupported,
  speakDivaText,
  startMicRmsMonitor,
  stopDivaSpeech,
  tryExecuteDivaVoiceCommand,
  unlockDivaAudio,
  type BrowserSpeechRecognition,
  type DivaVoiceState,
} from '@/utilities/divaVoice'

function buildWelcomeMessage(): ChatMessage {
  const sessionName = sessionManager.getUserSession()?.fullName?.trim()
  const greetingName = sessionName || 'there'
  return {
    id: `welcome-${Date.now()}`,
    sender: 'ai',
    text: `Hello ${greetingName}! I am **DIVA** (DiaWell Intelligent Virtual Assistant), your personal diabetes & nutrition companion.\n\nAsk about your glucose patterns, diabetes-safe meals, medications, or tap the **DW Voice Robot** for hands-free care.`,
    timestamp: Date.now(),
    alertType: 'none',
    metrics: [],
  }
}

function detectClinicalAlert(replyText: string): ClinicalAlertType {
  const lower = replyText.toLowerCase()
  if (lower.includes('hypoglycemia') || lower.includes('below 70') || lower.includes('< 70')) {
    return 'hypoglycemia_warning'
  }
  if (lower.includes('hyperglycemia') || lower.includes('above 250') || lower.includes('> 180')) {
    return 'hyperglycemia_warning'
  }
  if (lower.includes('ketone')) {
    return 'ketone_warning'
  }
  return 'none'
}

function extractNutritionBadges(replyText: string): NutritionMetricBadge[] {
  const badges: NutritionMetricBadge[] = []
  const kcalMatch = replyText.match(/(\d+(?:\.\d+)?)\s*(?:kcal|calories)/i)
  if (kcalMatch?.[1]) {
    badges.push({
      label: 'Calories',
      value: `${kcalMatch[1]} kcal`,
      isHighlight: false,
      badgeType: 'calories',
    })
  }
  const carbsMatch = replyText.match(/(\d+(?:\.\d+)?)\s*g\s*(?:net\s*)?carbs?/i)
  if (carbsMatch?.[1]) {
    badges.push({
      label: 'Carbs',
      value: `${carbsMatch[1]}g`,
      isHighlight: true,
      badgeType: 'carbohydrates',
    })
  }
  const proteinMatch = replyText.match(/(\d+(?:\.\d+)?)\s*g\s*protein/i)
  if (proteinMatch?.[1]) {
    badges.push({
      label: 'Protein',
      value: `${proteinMatch[1]}g`,
      isHighlight: false,
      badgeType: 'protein',
    })
  }
  return badges
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [buildWelcomeMessage()])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [isVoiceOverlayOpen, setIsVoiceOverlayOpen] = useState(false)
  const [voiceState, setVoiceState] = useState<DivaVoiceState>('idle')
  const [rmsLevel, setRmsLevel] = useState(0)
  const [mouthOpenness, setMouthOpenness] = useState(0)
  const [partialTranscript, setPartialTranscript] = useState('')
  const [latestAiResponse, setLatestAiResponse] = useState('')
  const [voiceError, setVoiceError] = useState<string | null>(null)
  const [localeIndex, setLocaleIndex] = useState(0)
  const [isAutoSpeakEnabled, setIsAutoSpeakEnabled] = useState(true)

  const abortRef = useRef<AbortController | null>(null)
  const lastUserPromptRef = useRef<string | null>(null)
  const messagesRef = useRef(messages)
  const patientContextRef = useRef<ChatPatientContext | null>(null)
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)
  const stopMicRmsRef = useRef<(() => void) | null>(null)
  const mouthPulseTimerRef = useRef<number | null>(null)
  const isAutoSpeakRef = useRef(isAutoSpeakEnabled)
  const localeRef = useRef(DIVA_VOICE_LOCALES[0].code)
  const isVoiceOpenRef = useRef(isVoiceOverlayOpen)

  const locale = DIVA_VOICE_LOCALES[localeIndex]?.code ?? 'en-IN'

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    isAutoSpeakRef.current = isAutoSpeakEnabled
  }, [isAutoSpeakEnabled])

  useEffect(() => {
    localeRef.current = locale
  }, [locale])

  useEffect(() => {
    isVoiceOpenRef.current = isVoiceOverlayOpen
  }, [isVoiceOverlayOpen])

  const stopMouthCadence = useCallback(() => {
    if (mouthPulseTimerRef.current !== null) {
      window.clearInterval(mouthPulseTimerRef.current)
      mouthPulseTimerRef.current = null
    }
    setMouthOpenness(0)
  }, [])

  const startMouthCadence = useCallback(() => {
    stopMouthCadence()
    let phase = 0
    mouthPulseTimerRef.current = window.setInterval(() => {
      phase += 0.65
      const next = 0.35 + Math.abs(Math.sin(phase)) * 0.65
      setMouthOpenness(next)
    }, 90)
  }, [stopMouthCadence])

  const stopSpeaking = useCallback(() => {
    stopDivaSpeech()
    stopMouthCadence()
    setVoiceState((prev) => (prev === 'speaking' ? 'idle' : prev))
  }, [stopMouthCadence])

  const stopRecognitionAndMic = useCallback(() => {
    const rec = recognitionRef.current
    if (rec) {
      recognitionRef.current = null
      try {
        rec.abort()
      } catch {
        // ignore abort errors
      }
    }
    if (stopMicRmsRef.current) {
      stopMicRmsRef.current()
      stopMicRmsRef.current = null
    }
    setRmsLevel(0)
  }, [])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
      stopRecognitionAndMic()
      stopDivaSpeech()
      stopMouthCadence()
    }
  }, [stopMouthCadence, stopRecognitionAndMic])

  const resolvePatientContext = useCallback(
    async (explicit?: ChatPatientContext | null): Promise<ChatPatientContext | null> => {
      if (explicit) {
        patientContextRef.current = explicit
        return explicit
      }
      if (patientContextRef.current) {
        return patientContextRef.current
      }
      const userSession = sessionManager.getUserSession()
      if (!userSession) return null
      const homeRes = await homeRepository.getDashboardData()
      if (homeRes.ok) {
        const ctx: ChatPatientContext = {
          patient_name: homeRes.data.profile?.name ?? userSession.fullName ?? null,
          latest_glucose: homeRes.data.metrics?.glucose?.value ?? null,
          active_medications: homeRes.data.metrics?.medication?.value ?? null,
          today_calories_in: homeRes.data.metrics?.nutrition?.value ?? null,
        }
        patientContextRef.current = ctx
        return ctx
      }
      return { patient_name: userSession.fullName ?? null }
    },
    [],
  )

  const speakIfVoiceActive = useCallback(
    (spokenText: string, forceSpeak = false) => {
      if (!isAutoSpeakRef.current || (!isVoiceOpenRef.current && !forceSpeak)) {
        setVoiceState('idle')
        return
      }
      speakDivaText(spokenText, localeRef.current, {
        onStart: () => {
          setVoiceState('speaking')
          startMouthCadence()
        },
        onWordPulse: () => {
          setMouthOpenness(0.55 + Math.random() * 0.45)
        },
        onEnd: () => {
          stopMouthCadence()
          setVoiceState((prev) => (prev === 'speaking' ? 'idle' : prev))
        },
        onError: () => {
          stopMouthCadence()
          setVoiceState('idle')
        },
      })
    },
    [startMouthCadence, stopMouthCadence],
  )

  const sendInternal = useCallback(
    async (
      rawText: string,
      explicitContext: ChatPatientContext | null | undefined,
      fromVoice: boolean,
    ): Promise<boolean> => {
      const text = rawText.trim()
      if (!text) return false

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      lastUserPromptRef.current = text

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text,
        timestamp: Date.now(),
        alertType: 'none',
        metrics: [],
      }

      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)
      setErrorMessage(null)
      if (fromVoice) {
        setVoiceError(null)
        setPartialTranscript(text)
        setVoiceState('thinking')
      }

      // 1. Check local/API hands-free clinical command (log glucose / schedule medication alarm)
      const voiceOutcome = await tryExecuteDivaVoiceCommand(text)
      if (controller.signal.aborted) return false

      if (voiceOutcome.handled) {
        const aiMessage: ChatMessage = {
          id: `ai-voice-${Date.now()}`,
          sender: 'ai',
          text: voiceOutcome.displayReply,
          timestamp: Date.now(),
          alertType: voiceOutcome.alertType,
          metrics: [],
        }
        setIsLoading(false)
        setMessages((prev) => [...prev, aiMessage])
        setLatestAiResponse(voiceOutcome.displayReply)
        if (fromVoice) {
          speakIfVoiceActive(voiceOutcome.spokenReply, true)
        }
        return true
      }

      // 2. Otherwise query DIVA AI chat endpoint with live patient context
      const resolvedContext = await resolvePatientContext(explicitContext)
      if (controller.signal.aborted) return false

      const history: ChatHistoryMessage[] = messagesRef.current
        .filter((msg) => !msg.isError && msg.text.trim())
        .slice(-6)
        .map((msg) => ({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text,
        }))

      const result = await chatRepository.sendMessage(
        {
          message: text,
          patientContext: resolvedContext,
          history,
        },
        controller.signal,
      )

      if (controller.signal.aborted) return false

      if (!result.ok) {
        setIsLoading(false)
        setErrorMessage(result.error)
        if (fromVoice) {
          setVoiceError(result.error)
          setVoiceState('error')
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'ai',
            text: result.error,
            timestamp: Date.now(),
            alertType: 'none',
            metrics: [],
            isError: true,
          },
        ])
        return false
      }

      const replyText = result.data.reply
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: replyText,
        timestamp: Date.now(),
        alertType: detectClinicalAlert(replyText),
        metrics: extractNutritionBadges(replyText),
      }

      setIsLoading(false)
      setMessages((prev) => [...prev, aiMessage])
      setLatestAiResponse(replyText)
      if (fromVoice) {
        speakIfVoiceActive(cleanTextForSpeech(replyText), true)
      }
      return true
    },
    [resolvePatientContext, speakIfVoiceActive],
  )

  const sendMessage = useCallback(
    async (rawText: string, patientContext?: ChatPatientContext | null): Promise<boolean> => {
      return sendInternal(rawText, patientContext, false)
    },
    [sendInternal],
  )

  const retryLastMessage = useCallback(
    async (patientContext?: ChatPatientContext | null): Promise<boolean> => {
      const prompt = lastUserPromptRef.current
      if (!prompt) return false
      return sendInternal(prompt, patientContext, false)
    },
    [sendInternal],
  )

  const clearConversation = useCallback(() => {
    abortRef.current?.abort()
    lastUserPromptRef.current = null
    setIsLoading(false)
    setErrorMessage(null)
    setPartialTranscript('')
    setLatestAiResponse('')
    setVoiceError(null)
    setMessages([buildWelcomeMessage()])
  }, [])

  const startListening = useCallback(() => {
    stopSpeaking()
    stopRecognitionAndMic()
    setVoiceError(null)
    setPartialTranscript('')

    if (!isSpeechRecognitionSupported()) {
      setVoiceState('error')
      setVoiceError(
        'Live browser speech recognition is unavailable here. Use Chrome/Edge/Safari over HTTPS or tap a quick command below.',
      )
      return
    }

    const recognition = createDivaSpeechRecognition(localeRef.current)
    if (!recognition) {
      setVoiceState('error')
      setVoiceError('Could not initialize speech recognition.')
      return
    }

    let finalText = ''
    let interimText = ''
    let dispatched = false

    recognitionRef.current = recognition
    setVoiceState('listening')

    void startMicRmsMonitor((level) => {
      setRmsLevel(level)
    }).then((cleanup) => {
      if (recognitionRef.current === recognition) {
        stopMicRmsRef.current = cleanup
      } else {
        cleanup()
      }
    })

    recognition.onresult = (event) => {
      let combinedInterim = ''
      let combinedFinal = ''
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i]
        const transcript = res[0]?.transcript ?? ''
        if (res.isFinal) {
          combinedFinal += transcript
        } else {
          combinedInterim += transcript
        }
      }
      if (combinedFinal.trim()) {
        finalText = combinedFinal.trim()
      }
      interimText = (combinedFinal + ' ' + combinedInterim).trim()
      if (interimText) {
        setPartialTranscript(interimText)
      }
    }

    recognition.onerror = (event) => {
      stopRecognitionAndMic()
      const msg =
        event.error === 'not-allowed' || event.error === 'service-not-allowed'
          ? 'Microphone permission was denied. Please allow microphone access in your browser.'
          : event.error === 'no-speech'
            ? "I didn't hear anything. Tap the DW chest orb and try speaking again."
            : event.error === 'aborted'
              ? null
              : `Voice input error: ${event.error}`
      if (msg) {
        setVoiceError(msg)
        setVoiceState('error')
      } else {
        setVoiceState('idle')
      }
      dispatched = true
    }

    recognition.onend = () => {
      const wasActive = recognitionRef.current === recognition
      stopRecognitionAndMic()
      if (!wasActive || dispatched) return
      const spoken = (finalText || interimText).trim()
      if (spoken) {
        dispatched = true
        void sendInternal(spoken, null, true)
      } else {
        setVoiceState('idle')
      }
    }

    try {
      recognition.start()
    } catch {
      stopRecognitionAndMic()
      setVoiceError('Could not start microphone capture. Please try again.')
      setVoiceState('error')
    }
  }, [sendInternal, stopRecognitionAndMic, stopSpeaking])

  const handleOrbTap = useCallback(() => {
    unlockDivaAudio()
    if (voiceState === 'listening') {
      const rec = recognitionRef.current
      if (rec) {
        try {
          rec.stop()
        } catch {
          stopRecognitionAndMic()
          setVoiceState('idle')
        }
      } else {
        setVoiceState('idle')
      }
      return
    }
    if (voiceState === 'speaking') {
      stopSpeaking()
      startListening()
      return
    }
    if (voiceState === 'thinking') {
      return
    }
    startListening()
  }, [startListening, stopRecognitionAndMic, stopSpeaking, voiceState])

  const runQuickVoiceCommand = useCallback(
    async (cmd: string) => {
      unlockDivaAudio()
      stopRecognitionAndMic()
      stopSpeaking()
      await sendInternal(cmd, null, true)
    },
    [sendInternal, stopRecognitionAndMic, stopSpeaking],
  )

  const replayLastResponse = useCallback(() => {
    unlockDivaAudio()
    if (!latestAiResponse.trim()) return
    speakIfVoiceActive(cleanTextForSpeech(latestAiResponse), true)
  }, [latestAiResponse, speakIfVoiceActive])

  const openVoiceOverlay = useCallback(
    (options?: { autoListen?: boolean; patientContext?: ChatPatientContext | null }) => {
      unlockDivaAudio()
      if (options?.patientContext) {
        patientContextRef.current = options.patientContext
      }
      setVoiceError(null)
      setIsVoiceOverlayOpen(true)
      isVoiceOpenRef.current = true
      if (options?.autoListen) {
        window.setTimeout(() => {
          startListening()
        }, 120)
      }
    },
    [startListening],
  )

  const closeVoiceOverlay = useCallback(() => {
    stopRecognitionAndMic()
    stopSpeaking()
    setIsVoiceOverlayOpen(false)
    setVoiceState('idle')
  }, [stopRecognitionAndMic, stopSpeaking])

  const cycleLocale = useCallback(() => {
    setLocaleIndex((prev) => (prev + 1) % DIVA_VOICE_LOCALES.length)
  }, [])

  const toggleAutoSpeak = useCallback(() => {
    unlockDivaAudio()
    setIsAutoSpeakEnabled((prev) => {
      if (prev) {
        stopDivaSpeech()
        stopMouthCadence()
        setVoiceState((state) => (state === 'speaking' ? 'idle' : state))
      }
      return !prev
    })
  }, [stopMouthCadence])

  const value = useMemo<ChatContextValue>(
    () => ({
      messages,
      isLoading,
      errorMessage,
      sendMessage,
      retryLastMessage,
      clearConversation,
      isVoiceOverlayOpen,
      openVoiceOverlay,
      closeVoiceOverlay,
      voiceState,
      rmsLevel,
      mouthOpenness,
      partialTranscript,
      latestAiResponse,
      voiceError,
      locale,
      cycleLocale,
      isAutoSpeakEnabled,
      toggleAutoSpeak,
      handleOrbTap,
      runQuickVoiceCommand,
      replayLastResponse,
      stopSpeaking,
    }),
    [
      clearConversation,
      closeVoiceOverlay,
      cycleLocale,
      errorMessage,
      handleOrbTap,
      isAutoSpeakEnabled,
      isLoading,
      isVoiceOverlayOpen,
      latestAiResponse,
      locale,
      messages,
      mouthOpenness,
      openVoiceOverlay,
      partialTranscript,
      replayLastResponse,
      retryLastMessage,
      rmsLevel,
      runQuickVoiceCommand,
      sendMessage,
      stopSpeaking,
      toggleAutoSpeak,
      voiceError,
      voiceState,
    ],
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

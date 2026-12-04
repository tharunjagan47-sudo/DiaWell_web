import {
  AlertTriangle,
  Droplets,
  MessageSquare,
  Mic,
  Pill,
  Sparkles,
  Square,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { DivaRobotAvatar } from '@/components/assistant/DivaRobotAvatar'
import { DiaWellAmbientBackground } from '@/components/brand/DiaWellAmbientBackground'
import { ROUTES } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'
import { useChatViewModel } from '@/viewmodels/useChatViewModel'

function renderInlineBold(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[var(--dw-text-primary)]">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <span key={idx}>{part}</span>
  })
}

const QUICK_VOICE_COMMANDS = [
  { label: 'Log fasting sugar 115', cmd: 'Log fasting sugar 115', icon: Droplets },
  { label: 'Remind Metformin at 8 PM', cmd: 'Remind me to take Metformin at 8 PM', icon: Pill },
  { label: 'Low-GI Indian lunch', cmd: 'Suggest a low-GI Indian lunch', icon: Utensils },
  { label: 'En sarkarai 145 after lunch', cmd: 'En sarkarai 145 after lunch', icon: Mic },
] as const

/**
 * Full-screen Siri-style DIVA Voice Assistant overlay matching Android SiriVoiceOverlay.
 */
export function DivaVoiceOverlay() {
  const navigate = useNavigate()
  const {
    isVoiceOverlayOpen,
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
  } = useChatViewModel()

  useEffect(() => {
    if (!isVoiceOverlayOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeVoiceOverlay()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeVoiceOverlay, isVoiceOverlayOpen])

  if (!isVoiceOverlayOpen) return null

  const badgeMeta =
    voiceState === 'listening'
      ? {
          text: 'LISTENING...',
          cls: 'border-cyan-400/60 bg-cyan-400/15 text-cyan-700 dark:text-cyan-300',
          icon: Mic,
        }
      : voiceState === 'thinking'
        ? {
            text: 'THINKING...',
            cls: 'border-fuchsia-400/60 bg-fuchsia-400/15 text-fuchsia-700 dark:text-fuchsia-300',
            icon: Sparkles,
          }
        : voiceState === 'speaking'
          ? {
              text: 'DIVA SPEAKING',
              cls: 'border-emerald-400/60 bg-emerald-400/15 text-emerald-700 dark:text-emerald-300',
              icon: Volume2,
            }
          : voiceState === 'error'
            ? {
                text: 'TRY AGAIN',
                cls: 'border-rose-400/60 bg-rose-400/15 text-rose-700 dark:text-rose-300',
                icon: AlertTriangle,
              }
            : {
                text: 'TAP DW LOGO TO SPEAK',
                cls: 'border-purple-400/50 bg-purple-500/15 text-[var(--dw-brand-primary)] dark:text-slate-100',
                icon: Mic,
              }

  const BadgeIcon = badgeMeta.icon

  const helperHint =
    voiceState === 'listening'
      ? 'Tap the DW chest orb when finished speaking'
      : voiceState === 'speaking'
        ? 'Tap the DW chest orb to interrupt and speak'
        : voiceState === 'thinking'
          ? 'DIVA is analyzing...'
          : 'Tap the DW logo on DIVA’s chest to speak'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DIVA Voice Assistant"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[var(--dw-bg-canvas)] text-[var(--dw-text-primary)]"
    >
      <DiaWellAmbientBackground />

      {/* Top Header Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between gap-2 px-4 pt-4 sm:px-6">
        <button
          type="button"
          onClick={closeVoiceOverlay}
          aria-label="Close DIVA Voice"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--dw-border)] bg-[var(--dw-surface-glass)] text-[var(--dw-text-primary)] backdrop-blur-md hover:border-[var(--dw-brand-primary)] cursor-pointer transition-colors"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          onClick={cycleLocale}
          title="Switch voice language (en-IN / en-US / ta-IN)"
          className="min-w-0 flex-1 text-left px-2 cursor-pointer"
        >
          <div className="truncate text-base font-extrabold tracking-tight text-[var(--dw-text-primary)]">
            DIVA Voice
          </div>
          <div className="truncate text-xs text-[var(--dw-text-secondary)]">
            {locale} • Hands-Free Care
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              closeVoiceOverlay()
              navigate(ROUTES.ASSISTANT)
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/60 bg-purple-500/20 px-3 py-1.5 text-xs font-bold text-[var(--dw-brand-primary)] dark:text-white hover:bg-purple-500/30 cursor-pointer transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={toggleAutoSpeak}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors',
              isAutoSpeakEnabled
                ? 'border-cyan-400/70 bg-cyan-400/15 text-cyan-700 dark:text-cyan-300'
                : 'border-[var(--dw-border)] bg-[var(--dw-surface-card)] text-[var(--dw-text-secondary)]',
            )}
          >
            {isAutoSpeakEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>{isAutoSpeakEnabled ? 'On' : 'Muted'}</span>
          </button>
        </div>
      </header>

      {/* Center Robot & Transcript Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-4 text-center">
        <div
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold tracking-wider uppercase',
            badgeMeta.cls,
          )}
        >
          <BadgeIcon className="h-3.5 w-3.5" />
          <span>{badgeMeta.text}</span>
        </div>

        <div className="my-3">
          <DivaRobotAvatar
            voiceState={voiceState}
            rmsLevel={rmsLevel}
            mouthOpenness={mouthOpenness}
            onOrbTap={handleOrbTap}
            size="lg"
          />
        </div>

        {partialTranscript && (
          <p className="mt-1 max-w-lg text-base font-semibold leading-snug text-[var(--dw-text-primary)]">
            &ldquo;{partialTranscript}&rdquo;
          </p>
        )}

        {voiceError && (
          <p className="mt-2 max-w-md rounded-xl border border-[var(--dw-danger-border)] bg-[var(--dw-danger-bg)] px-3.5 py-2 text-xs font-medium text-[var(--dw-danger-text)]">
            {voiceError}
          </p>
        )}

        {latestAiResponse && voiceState !== 'listening' && (
          <div className="mt-3 w-full max-w-xl rounded-2xl border border-[var(--dw-border)] bg-[var(--dw-surface-glass)] px-4 py-3 text-left backdrop-blur-md">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--dw-brand-primary)]">
                DIVA Response
              </span>
              <button
                type="button"
                onClick={replayLastResponse}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--dw-border)] bg-[var(--dw-surface-card)] px-2 py-1 text-[11px] font-semibold text-[var(--dw-text-primary)] hover:border-[var(--dw-brand-primary)] cursor-pointer transition-colors"
              >
                <Volume2 className="h-3 w-3 text-[var(--dw-brand-primary)]" />
                <span>Listen</span>
              </button>
            </div>
            <div className="max-h-36 overflow-y-auto text-xs sm:text-sm leading-relaxed text-[var(--dw-text-secondary)] whitespace-pre-wrap">
              {renderInlineBold(latestAiResponse)}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Quick Actions & Status Bar */}
      <footer className="relative z-10 mx-auto w-full max-w-4xl px-4 pb-5 pt-2 sm:px-6">
        <p className="mb-2 text-center text-[11px] font-medium text-[var(--dw-text-secondary)]">
          Try saying or tap a voice action:
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_VOICE_COMMANDS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => void runQuickVoiceCommand(item.cmd)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--dw-border)] bg-[var(--dw-surface-glass)] px-3 py-1.5 text-xs font-medium text-[var(--dw-text-primary)] backdrop-blur-md hover:border-[var(--dw-brand-primary)] cursor-pointer transition-colors"
              >
                <Icon className="h-3.5 w-3.5 text-[var(--dw-brand-primary)]" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--dw-text-secondary)]">{helperHint}</p>

          {voiceState === 'speaking' && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-300 hover:bg-rose-500/30 cursor-pointer"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}

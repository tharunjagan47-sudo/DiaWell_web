import { useState, type FormEvent } from 'react'
import { AlertTriangle, Bot, Mic, RotateCcw, Send, Sparkles, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/utilities/cn'
import { useChatViewModel } from '@/viewmodels/useChatViewModel'
import { useHomeViewModel } from '@/viewmodels/useHomeViewModel'

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <span key={idx}>{part}</span>
  })
}

const QUICK_PROMPTS = [
  'What is a diabetes-friendly Indian dinner?',
  'How can I manage a post-meal glucose spike?',
  'What light exercise is safe after meals?',
  'Tips for consistent medication adherence',
]

export function AssistantPage() {
  const { session } = useAuth()
  const { uiState: homeState } = useHomeViewModel()
  const {
    messages,
    isLoading,
    sendMessage,
    retryLastMessage,
    clearConversation,
    openVoiceOverlay,
  } = useChatViewModel()

  const [input, setInput] = useState('')

  const patientContext = {
    patient_name: homeState.dashboardData?.profile?.name ?? session?.fullName ?? null,
    latest_glucose: homeState.dashboardData?.metrics?.glucose?.value ?? null,
    active_medications: homeState.dashboardData?.metrics?.medication?.value ?? null,
    today_calories_in: homeState.dashboardData?.metrics?.nutrition?.value ?? null,
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!input.trim() || isLoading) return
    const text = input
    setInput('')
    await sendMessage(text, patientContext)
  }

  return (
    <div className="dw-animate-pop-in mx-auto flex max-w-4xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openVoiceOverlay({ autoListen: true, patientContext })}
            title="Launch DIVA Voice Robot"
            className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/50 bg-[#161524] p-0.5 shadow-[var(--dw-shadow-brand)] hover:scale-105 transition-transform cursor-pointer"
          >
            <img
              src="/diva/diva_avatar.png"
              alt="DIVA Assistant Robot"
              className="h-full w-full rounded-[14px] object-cover"
            />
            <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-[#0F0E17] shadow">
              <Mic className="h-3 w-3" />
            </span>
          </button>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--dw-text-primary)]">
              DIVA AI
            </h2>
            <p className="text-xs text-[var(--dw-text-secondary)]">
              Context-aware diabetes assistant &amp; hands-free voice robot.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            pill
            shimmer
            leftIcon={<Mic className="h-3.5 w-3.5" />}
            onClick={() => openVoiceOverlay({ autoListen: true, patientContext })}
          >
            Voice Robot
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={clearConversation}
          >
            Clear Chat
          </Button>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isLoading}
            onClick={() => void sendMessage(prompt, patientContext)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--dw-border)] bg-[var(--dw-surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--dw-text-secondary)] hover:border-[var(--dw-brand-primary)] hover:text-[var(--dw-text-primary)] cursor-pointer transition-colors disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3 text-[var(--dw-brand-primary)]" />
            <span>{prompt}</span>
          </button>
        ))}
      </div>

      {/* Message Thread */}
      <Card padding="md" className="min-h-[420px] max-h-[60vh] overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user'
          return (
            <div
              key={msg.id}
              className={cn('flex flex-col gap-1.5', isUser ? 'items-end' : 'items-start')}
            >
              <div
                className={cn(
                  'max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap',
                  isUser
                    ? 'dw-brand-gradient text-white rounded-br-sm'
                    : msg.isError
                      ? 'border border-[var(--dw-danger-border)] bg-[var(--dw-danger-bg)] text-[var(--dw-danger-text)] rounded-bl-sm'
                      : 'border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)] text-[var(--dw-text-primary)] rounded-bl-sm',
                )}
              >
                {msg.alertType !== 'none' && (
                  <div className="mb-2 flex items-center gap-1.5 font-bold text-[var(--dw-warning-text)]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Clinical Attention</span>
                  </div>
                )}

                <p>{renderFormattedText(msg.text)}</p>

                {msg.metrics.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {msg.metrics.map((metric) => (
                      <Badge key={`${msg.id}-${metric.label}`} tone="brand" size="sm">
                        {metric.label}: {metric.value}
                      </Badge>
                    ))}
                  </div>
                )}

                {msg.isError && (
                  <div className="mt-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<RotateCcw className="h-3 w-3" />}
                      onClick={() => void retryLastMessage(patientContext)}
                    >
                      Retry
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-[var(--dw-text-muted)]">
            <Bot className="h-4 w-4 animate-pulse text-[var(--dw-brand-primary)]" />
            <span>DIVA is thinking...</span>
          </div>
        )}
      </Card>

      {/* Composer */}
      <form className="flex items-center gap-2.5" onSubmit={handleSubmit}>
        <Input
          placeholder="Ask DIVA or say 'Log sugar 115' / 'Remind Metformin at 8 PM'..."
          value={input}
          disabled={isLoading}
          onChange={(e) => setInput(e.target.value)}
          containerClassName="flex-1"
        />
        <Button
          type="button"
          variant="secondary"
          pill
          onClick={() => openVoiceOverlay({ autoListen: true, patientContext })}
          aria-label="Speak to DIVA Voice Robot"
          title="Speak to DIVA Voice Robot"
          leftIcon={<Mic className="h-4 w-4 text-[var(--dw-brand-primary)]" />}
        >
          <span className="hidden sm:inline">Speak</span>
        </Button>
        <Button
          type="submit"
          variant="primary"
          pill
          shimmer
          loading={isLoading}
          leftIcon={<Send className="h-4 w-4" />}
        >
          Send
        </Button>
      </form>
    </div>
  )
}

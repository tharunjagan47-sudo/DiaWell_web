import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/utilities/cn'

export type AuthAlertTone = 'error' | 'success' | 'info'

export interface AuthAlertProps {
  tone?: AuthAlertTone
  title?: string
  message: string
  onDismiss?: () => void
  className?: string
}

const TONE_STYLES: Record<AuthAlertTone, string> = {
  error:
    'border-[var(--dw-danger-border)] bg-[var(--dw-danger-bg)] text-[var(--dw-danger-text)]',
  success:
    'border-[var(--dw-success-border)] bg-[var(--dw-success-bg)] text-[var(--dw-success-text)]',
  info: 'border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-soft-text)]',
}

export function AuthAlert({
  tone = 'error',
  title,
  message,
  onDismiss,
  className,
}: AuthAlertProps) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'info' ? Info : AlertCircle

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 text-xs',
        TONE_STYLES[tone],
        className,
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="space-y-0.5 min-w-0">
          {title && <p className="font-bold leading-snug">{title}</p>}
          <p className="leading-relaxed font-medium break-words">{message}</p>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="shrink-0 rounded-lg p-1 opacity-75 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-opacity"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

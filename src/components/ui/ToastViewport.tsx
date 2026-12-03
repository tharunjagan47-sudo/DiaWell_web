import { createPortal } from 'react-dom'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useToast } from '@/hooks/useToast'
import type { ToastItem, ToastTone } from '@/store/toastContextObject'
import { cn } from '@/utilities/cn'

const TONE_ICON: Record<ToastTone, typeof Info> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const TONE_STYLES: Record<ToastTone, { container: string; iconWrap: string; bar: string }> = {
  success: {
    container: 'border-[var(--dw-success-border)]',
    iconWrap: 'bg-[var(--dw-success-bg)] text-[var(--dw-success-text)]',
    bar: 'bg-[var(--dw-success)]',
  },
  error: {
    container: 'border-[var(--dw-danger-border)]',
    iconWrap: 'bg-[var(--dw-danger-bg)] text-[var(--dw-danger-text)]',
    bar: 'bg-[var(--dw-danger)]',
  },
  warning: {
    container: 'border-[var(--dw-warning-border)]',
    iconWrap: 'bg-[var(--dw-warning-bg)] text-[var(--dw-warning-text)]',
    bar: 'bg-[var(--dw-warning)]',
  },
  info: {
    container: 'border-[var(--dw-info-border)]',
    iconWrap: 'bg-[var(--dw-info-bg)] text-[var(--dw-info-text)]',
    bar: 'bg-[var(--dw-info)]',
  },
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  const Icon = TONE_ICON[item.tone]
  const style = TONE_STYLES[item.tone]

  return (
    <div
      role="status"
      className={cn(
        'dw-animate-toast-in pointer-events-auto relative overflow-hidden rounded-2xl border bg-[var(--dw-surface-card)]/95 p-4 shadow-[var(--dw-shadow-elevated)] backdrop-blur-md',
        style.container,
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
            style.iconWrap,
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-semibold text-[var(--dw-text-primary)]">{item.title}</p>
          {item.description && (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--dw-text-secondary)]">
              {item.description}
            </p>
          )}
          {item.action && (
            <button
              type="button"
              onClick={() => {
                item.action?.onClick()
                onDismiss(item.id)
              }}
              className="mt-2 text-xs font-bold text-[var(--dw-brand-primary)] hover:underline cursor-pointer"
            >
              {item.action.label}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Dismiss notification"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--dw-text-muted)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)] cursor-pointer transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {item.durationMs > 0 && (
        <div
          aria-hidden="true"
          style={{
            animationName: 'dw-toast-progress',
            animationDuration: `${item.durationMs}ms`,
            animationTimingFunction: 'linear',
            animationFillMode: 'forwards',
          }}
          className={cn('absolute inset-x-0 bottom-0 h-0.5 origin-left opacity-80', style.bar)}
        />
      )}
    </div>
  )
}

export function ToastViewport() {
  const { toasts, dismissToast } = useToast()

  if (typeof document === 'undefined' || toasts.length === 0) return null

  return createPortal(
    <aside
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-22 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 md:bottom-5 md:right-5"
    >
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} onDismiss={dismissToast} />
      ))}
    </aside>,
    document.body,
  )
}

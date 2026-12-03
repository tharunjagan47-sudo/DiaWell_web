import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, X } from 'lucide-react'
import { Button, IconButton } from '@/components/ui/Button'
import { cn } from '@/utilities/cn'

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  icon?: ReactNode
  size?: DialogSize
  closeOnBackdropClick?: boolean
  children: ReactNode
  footer?: ReactNode
  className?: string
}

const DIALOG_WIDTH_CLASSES: Record<DialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-xl',
  xl: 'max-w-3xl',
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  icon,
  size = 'md',
  closeOnBackdropClick = true,
  children,
  footer,
  className,
}: DialogProps) {
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="presentation"
    >
      <div
        aria-hidden="true"
        onClick={closeOnBackdropClick ? onClose : undefined}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn(
          'dw-animate-dialog-in relative z-10 w-full rounded-[22px] border border-[var(--dw-border-strong)] bg-[var(--dw-surface-card)] shadow-[var(--dw-shadow-elevated)]',
          DIALOG_WIDTH_CLASSES[size],
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--dw-border)] px-6 py-4.5">
          <div className="flex items-center gap-3 min-w-0">
            {icon && (
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-primary)]">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2
                id={titleId}
                className="text-base font-bold tracking-tight text-[var(--dw-text-primary)]"
              >
                {title}
              </h2>
              {description && (
                <p id={descId} className="mt-0.5 text-xs text-[var(--dw-text-secondary)]">
                  {description}
                </p>
              )}
            </div>
          </div>

          <IconButton
            aria-label="Close dialog"
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="max-h-[70vh] overflow-y-auto px-6 py-5 text-sm text-[var(--dw-text-primary)]">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--dw-border)] px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

export interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'brand' | 'danger'
  icon?: ReactNode
  loading?: boolean
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'brand',
  icon,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center">
        <div
          className={cn(
            'inline-flex h-14 w-14 items-center justify-center rounded-2xl border',
            tone === 'danger'
              ? 'border-[var(--dw-danger-border)] bg-[var(--dw-danger-bg)] text-[var(--dw-danger-text)]'
              : 'border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-primary)]',
          )}
        >
          {icon ?? <AlertTriangle className="h-6 w-6" />}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--dw-text-secondary)]">
          {description}
        </p>

        <div className="mt-6 flex w-full flex-col-reverse gap-2.5 sm:flex-row">
          <Button
            variant="secondary"
            fullWidth
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            shimmer={tone === 'brand'}
            fullWidth
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

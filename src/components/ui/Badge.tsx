import type { ReactNode } from 'react'
import { cn } from '@/utilities/cn'

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'
export type BadgeSize = 'sm' | 'md'

export interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  size?: BadgeSize
  dot?: boolean
  icon?: ReactNode
  className?: string
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'bg-[var(--dw-bg-secondary)] text-[var(--dw-text-secondary)] border-[var(--dw-border)]',
  brand:
    'bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-soft-text)] border-[var(--dw-brand-soft-border)]',
  success:
    'bg-[var(--dw-success-bg)] text-[var(--dw-success-text)] border-[var(--dw-success-border)]',
  warning:
    'bg-[var(--dw-warning-bg)] text-[var(--dw-warning-text)] border-[var(--dw-warning-border)]',
  danger:
    'bg-[var(--dw-danger-bg)] text-[var(--dw-danger-text)] border-[var(--dw-danger-border)]',
  info:
    'bg-[var(--dw-info-bg)] text-[var(--dw-info-text)] border-[var(--dw-info-border)]',
}

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--dw-text-muted)]',
  brand: 'bg-[var(--dw-brand-primary)]',
  success: 'bg-[var(--dw-success)]',
  warning: 'bg-[var(--dw-warning)]',
  danger: 'bg-[var(--dw-danger)]',
  info: 'bg-[var(--dw-info)]',
}

export function Badge({
  children,
  tone = 'neutral',
  size = 'sm',
  dot = false,
  icon,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px] leading-4' : 'px-3 py-1 text-xs leading-4',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', DOT_CLASSES[tone])} />}
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  )
}

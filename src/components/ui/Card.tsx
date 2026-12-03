import type { HTMLAttributes, ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { cn } from '@/utilities/cn'

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'hero' | 'interactive'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'dw-card-surface',
  elevated: 'bg-[var(--dw-surface-elevated)] border border-[var(--dw-border)] shadow-[var(--dw-shadow-elevated)]',
  outlined: 'bg-transparent border border-[var(--dw-border-strong)]',
  hero: 'dw-hero-gradient text-white border border-white/15 shadow-[var(--dw-shadow-brand)]',
  interactive:
    'dw-card-surface transition-all duration-150 hover:border-[var(--dw-border-accent)] hover:shadow-[var(--dw-shadow-elevated)]',
}

const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-7',
}

export function Card({
  variant = 'default',
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[18px]',
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0 space-y-1">
        <h3 className="text-base font-semibold tracking-tight text-[var(--dw-text-primary)]">
          {title}
        </h3>
        {description && (
          <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mt-4', className)}>{children}</div>
}

export function CardFooter({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dw-border)] pt-4',
        className,
      )}
    >
      {children}
    </div>
  )
}

export interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  statusText?: string
  statusTone?: BadgeTone
  icon: ReactNode
  accentTone?: 'brand' | 'success' | 'warning' | 'info' | 'danger'
  actionLabel?: string
  onActionClick?: () => void
  className?: string
}

const ACCENT_ICON_CLASSES: Record<NonNullable<StatCardProps['accentTone']>, string> = {
  brand:
    'bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-primary)] border-[var(--dw-brand-soft-border)]',
  success:
    'bg-[var(--dw-success-bg)] text-[var(--dw-success-text)] border-[var(--dw-success-border)]',
  warning:
    'bg-[var(--dw-warning-bg)] text-[var(--dw-warning-text)] border-[var(--dw-warning-border)]',
  info: 'bg-[var(--dw-info-bg)] text-[var(--dw-info-text)] border-[var(--dw-info-border)]',
  danger:
    'bg-[var(--dw-danger-bg)] text-[var(--dw-danger-text)] border-[var(--dw-danger-border)]',
}

export function StatCard({
  title,
  value,
  subtitle,
  statusText,
  statusTone = 'neutral',
  icon,
  accentTone = 'brand',
  actionLabel,
  onActionClick,
  className,
}: StatCardProps) {
  return (
    <Card
      variant={onActionClick ? 'interactive' : 'default'}
      padding="md"
      onClick={onActionClick}
      className={cn(
        'flex flex-col justify-between gap-4',
        onActionClick && 'cursor-pointer',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            'inline-flex h-10 w-10 items-center justify-center rounded-xl border shrink-0',
            ACCENT_ICON_CLASSES[accentTone],
          )}
        >
          {icon}
        </div>
        {statusText && (
          <Badge tone={statusTone} size="sm" dot>
            {statusText}
          </Badge>
        )}
      </div>

      <div className="space-y-1">
        <p className="dw-tabular text-2xl font-bold tracking-tight text-[var(--dw-text-primary)]">
          {value}
        </p>
        <p className="text-xs font-semibold text-[var(--dw-text-secondary)]">{title}</p>
        {subtitle && (
          <p className="text-xs text-[var(--dw-text-muted)] line-clamp-1">{subtitle}</p>
        )}
      </div>

      {actionLabel && (
        <div className="flex items-center justify-end border-t border-[var(--dw-border)]/70 pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dw-brand-primary)]">
            <span>{actionLabel}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      )}
    </Card>
  )
}

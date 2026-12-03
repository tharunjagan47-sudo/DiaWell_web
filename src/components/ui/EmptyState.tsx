import type { ReactNode } from 'react'
import { cn } from '@/utilities/cn'

export interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[18px] border border-dashed border-[var(--dw-border-strong)] bg-[var(--dw-bg-secondary)]/55 px-6 py-10 text-center',
        className,
      )}
    >
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-primary)]">
        {icon}
      </div>
      <h4 className="mt-4 text-sm font-semibold text-[var(--dw-text-primary)]">{title}</h4>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--dw-text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

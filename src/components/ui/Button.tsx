import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utilities/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'soft' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  pill?: boolean
  shimmer?: boolean
  loading?: boolean
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'dw-brand-gradient text-white shadow-[var(--dw-shadow-brand)] hover:brightness-110 active:brightness-95 border border-white/15',
  secondary:
    'bg-[var(--dw-surface-elevated)] text-[var(--dw-text-primary)] border border-[var(--dw-border-strong)] hover:border-[var(--dw-brand-primary)]',
  outline:
    'bg-transparent text-[var(--dw-text-primary)] border border-[var(--dw-border-strong)] hover:bg-[var(--dw-surface-elevated)]',
  ghost:
    'bg-transparent text-[var(--dw-text-secondary)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)] border border-transparent',
  soft:
    'bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-soft-text)] border border-[var(--dw-brand-soft-border)] hover:brightness-105',
  danger:
    'bg-[var(--dw-danger)] text-white border border-transparent hover:brightness-110 active:brightness-95',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8.5 px-3.5 text-xs gap-1.5',
  md: 'h-10.5 px-4.5 text-sm gap-2',
  lg: 'h-12 px-6 text-sm gap-2.5',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      pill = false,
      shimmer = true,
      loading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled || loading)

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          'relative inline-flex max-w-full items-center justify-center font-semibold tracking-tight transition-all duration-150 select-none cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dw-brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dw-bg-canvas)]',
          'disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.985]',
          pill ? 'rounded-full' : 'rounded-xl',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          shimmer && variant === 'primary' && !isDisabled && 'dw-btn-sheen',
          fullWidth && 'w-full',
          className,
        )}
        {...rest}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        <span className="truncate">{children}</span>
        {!loading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    )
  },
)

Button.displayName = 'Button'

export type IconButtonVariant = 'glass' | 'secondary' | 'ghost' | 'outline' | 'danger'
export type IconButtonSize = 'sm' | 'md' | 'lg'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string
  variant?: IconButtonVariant
  size?: IconButtonSize
  pill?: boolean
}

const ICON_VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  glass:
    'dw-glass-surface text-[var(--dw-text-primary)] hover:border-[var(--dw-border-accent)]',
  secondary:
    'bg-[var(--dw-surface-elevated)] text-[var(--dw-text-primary)] border border-[var(--dw-border)] hover:border-[var(--dw-brand-primary)]',
  ghost:
    'bg-transparent text-[var(--dw-text-secondary)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)]',
  outline:
    'bg-transparent text-[var(--dw-text-primary)] border border-[var(--dw-border-strong)] hover:bg-[var(--dw-surface-elevated)]',
  danger:
    'bg-[var(--dw-danger-bg)] text-[var(--dw-danger-text)] border border-[var(--dw-danger-border)] hover:brightness-110',
}

const ICON_SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      pill = true,
      className,
      children,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer active:scale-95',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dw-brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dw-bg-canvas)]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          pill ? 'rounded-full' : 'rounded-xl',
          ICON_VARIANT_CLASSES[variant],
          ICON_SIZE_CLASSES[size],
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    )
  },
)

IconButton.displayName = 'IconButton'

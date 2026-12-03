import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { ChevronDown, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/utilities/cn'

interface FieldChromeProps {
  id?: string
  label?: string
  hint?: string
  error?: string
  required?: boolean
  className?: string
  children: ReactNode
}

function FieldChrome({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: FieldChromeProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={id}
          className="flex items-center gap-1 text-xs font-semibold tracking-wide text-[var(--dw-text-primary)]"
        >
          <span>{label}</span>
          {required && <span className="text-[var(--dw-danger)]">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={id ? `${id}-error` : undefined} className="text-xs font-medium text-[var(--dw-danger-text)]">
          {error}
        </p>
      ) : (
        hint && (
          <p id={id ? `${id}-hint` : undefined} className="text-xs text-[var(--dw-text-muted)]">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  hint?: string
  error?: string
  leftIcon?: ReactNode
  rightElement?: ReactNode
  unit?: string
  passwordToggle?: boolean
  containerClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      leftIcon,
      rightElement,
      unit,
      passwordToggle = false,
      type = 'text',
      required,
      disabled,
      id: providedId,
      className,
      containerClassName,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId()
    const inputId = providedId ?? generatedId
    const [showPassword, setShowPassword] = useState(false)
    const isPasswordType = type === 'password'
    const resolvedType = isPasswordType && passwordToggle && showPassword ? 'text' : type
    const hasRightAddon = Boolean(rightElement || unit || (isPasswordType && passwordToggle))

    return (
      <FieldChrome
        id={inputId}
        label={label}
        hint={hint}
        error={error}
        required={required}
        className={containerClassName}
      >
        <div
          className={cn(
            'relative flex items-center rounded-xl border bg-[var(--dw-surface-input)] transition-colors duration-150',
            error
              ? 'border-[var(--dw-danger)] focus-within:ring-2 focus-within:ring-[var(--dw-danger)]/25'
              : 'border-[var(--dw-border)] focus-within:border-[var(--dw-brand-primary)] focus-within:ring-2 focus-within:ring-[var(--dw-brand-primary)]/20',
            disabled && 'opacity-60 cursor-not-allowed',
          )}
        >
          {leftIcon && (
            <span className="pointer-events-none pl-3.5 text-[var(--dw-text-muted)]">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            type={resolvedType}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            className={cn(
              'h-11 w-full bg-transparent text-sm text-[var(--dw-text-primary)] placeholder:text-[var(--dw-text-muted)] focus:outline-none disabled:cursor-not-allowed',
              leftIcon ? 'pl-2.5' : 'pl-3.5',
              hasRightAddon ? 'pr-2' : 'pr-3.5',
              className,
            )}
            {...rest}
          />

          {unit && (
            <span className="pr-3.5 text-xs font-semibold text-[var(--dw-text-secondary)] select-none shrink-0">
              {unit}
            </span>
          )}

          {isPasswordType && passwordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--dw-text-muted)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)] cursor-pointer transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}

          {rightElement && <div className="pr-2.5 shrink-0">{rightElement}</div>}
        </div>
      </FieldChrome>
    )
  },
)

Input.displayName = 'Input'

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  hint?: string
  error?: string
  options?: SelectOption[]
  containerClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      hint,
      error,
      options,
      required,
      disabled,
      id: providedId,
      className,
      containerClassName,
      children,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId()
    const selectId = providedId ?? generatedId

    return (
      <FieldChrome
        id={selectId}
        label={label}
        hint={hint}
        error={error}
        required={required}
        className={containerClassName}
      >
        <div
          className={cn(
            'relative flex items-center rounded-xl border bg-[var(--dw-surface-input)] transition-colors duration-150',
            error
              ? 'border-[var(--dw-danger)] focus-within:ring-2 focus-within:ring-[var(--dw-danger)]/25'
              : 'border-[var(--dw-border)] focus-within:border-[var(--dw-brand-primary)] focus-within:ring-2 focus-within:ring-[var(--dw-brand-primary)]/20',
            disabled && 'opacity-60 cursor-not-allowed',
          )}
        >
          <select
            ref={ref}
            id={selectId}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-11 w-full appearance-none bg-transparent pl-3.5 pr-9 text-sm text-[var(--dw-text-primary)] focus:outline-none cursor-pointer disabled:cursor-not-allowed',
              className,
            )}
            {...rest}
          >
            {options
              ? options.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="bg-[var(--dw-surface-card)] text-[var(--dw-text-primary)]"
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 h-4 w-4 text-[var(--dw-text-muted)]"
            aria-hidden="true"
          />
        </div>
      </FieldChrome>
    )
  },
)

Select.displayName = 'Select'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      hint,
      error,
      required,
      disabled,
      rows = 4,
      id: providedId,
      className,
      containerClassName,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId()
    const textareaId = providedId ?? generatedId

    return (
      <FieldChrome
        id={textareaId}
        label={label}
        hint={hint}
        error={error}
        required={required}
        className={containerClassName}
      >
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full rounded-xl border bg-[var(--dw-surface-input)] px-3.5 py-2.5 text-sm text-[var(--dw-text-primary)] placeholder:text-[var(--dw-text-muted)] transition-colors duration-150 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed',
            error
              ? 'border-[var(--dw-danger)] focus:ring-2 focus:ring-[var(--dw-danger)]/25'
              : 'border-[var(--dw-border)] focus:border-[var(--dw-brand-primary)] focus:ring-2 focus:ring-[var(--dw-brand-primary)]/20',
            className,
          )}
          {...rest}
        />
      </FieldChrome>
    )
  },
)

Textarea.displayName = 'Textarea'

export interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  className?: string
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}: SwitchProps) {
  const id = useId()

  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label
              htmlFor={id}
              className="block text-sm font-medium text-[var(--dw-text-primary)] cursor-pointer"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-xs text-[var(--dw-text-secondary)]">{description}</p>
          )}
        </div>
      )}

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dw-brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dw-bg-canvas)]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          checked
            ? 'border-transparent dw-brand-gradient'
            : 'border-[var(--dw-border-strong)] bg-[var(--dw-bg-secondary)]',
        )}
      >
        <span
          className={cn(
            'inline-block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform duration-200',
            checked ? 'translate-x-5.5' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  )
}

export interface SegmentedOption<T extends string> {
  label: string
  value: T
  icon?: ReactNode
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (next: T) => void
  size?: 'sm' | 'md'
  fullWidth?: boolean
  className?: string
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)] p-1 gap-1',
        fullWidth && 'w-full',
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap',
              fullWidth && 'flex-1',
              size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm',
              isActive
                ? 'dw-brand-gradient text-white shadow-sm'
                : 'text-[var(--dw-text-secondary)] hover:text-[var(--dw-text-primary)]',
            )}
          >
            {option.icon && <span className="inline-flex shrink-0">{option.icon}</span>}
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

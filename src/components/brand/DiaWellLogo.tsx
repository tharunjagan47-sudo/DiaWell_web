import { cn } from '@/utilities/cn'

export interface DiaWellLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showWordmark?: boolean
  showTagline?: boolean
  wordmarkTone?: 'auto' | 'light'
  className?: string
}

const EMBLEM_SIZES = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 64,
  xl: 88,
} as const

const WORDMARK_CLASSES = {
  xs: 'text-base',
  sm: 'text-lg',
  md: 'text-xl',
  lg: 'text-2xl',
  xl: 'text-3xl',
} as const

export function DiaWellEmblem({
  size = 40,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <img
      src="/diawell-logo.webp"
      alt="DiaWell Logo"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn(
        'shrink-0 select-none rounded-full object-cover ring-1 ring-[#A855F7]/40 shadow-[0_0_16px_rgba(168,85,247,0.3)]',
        className,
      )}
    />
  )
}

export function DiaWellWordmark({
  size = 'sm',
  tone = 'auto',
  className,
}: {
  size?: DiaWellLogoProps['size']
  tone?: DiaWellLogoProps['wordmarkTone']
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-baseline font-[var(--font-display)] font-bold tracking-tight select-none',
        WORDMARK_CLASSES[size ?? 'sm'],
        tone === 'light' ? 'text-white' : 'text-[var(--dw-text-primary)]',
        className,
      )}
    >
      <span>D</span>
      <span className="relative inline-block">
        {/* Dotless 'i' with DiaWell orchid heart accent replacing the tittle */}
        <span>&#x0131;</span>
        <svg
          viewBox="0 0 12 12"
          aria-hidden="true"
          className="pointer-events-none absolute -top-[0.04em] left-1/2 h-[0.34em] w-[0.34em] -translate-x-1/2"
        >
          <path
            d="M6 10.6C5.7 10.4 1.2 7.2 1.2 4.1C1.2 2.5 2.4 1.4 3.9 1.4C4.8 1.4 5.5 1.9 6 2.6C6.5 1.9 7.2 1.4 8.1 1.4C9.6 1.4 10.8 2.5 10.8 4.1C10.8 7.2 6.3 10.4 6 10.6Z"
            fill={tone === 'light' ? '#F0ABFC' : '#A855F7'}
          />
        </svg>
      </span>
      <span>aWell</span>
    </span>
  )
}

export function DiaWellLogo({
  size = 'sm',
  showWordmark = true,
  showTagline = false,
  wordmarkTone = 'auto',
  className,
}: DiaWellLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <DiaWellEmblem size={EMBLEM_SIZES[size]} />
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <DiaWellWordmark size={size} tone={wordmarkTone} />
          {showTagline && (
            <span
              className={cn(
                'mt-0.5 text-[11px] font-medium',
                wordmarkTone === 'light' ? 'text-violet-100/80' : 'text-[var(--dw-text-secondary)]',
              )}
            >
              Diabetes Care &amp; Wellness
            </span>
          )}
        </div>
      )}
    </div>
  )
}

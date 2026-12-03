import { useId } from 'react'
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
  const uid = useId().replace(/:/g, '')
  const ringId = `dw-ring-${uid}`
  const ribbonId = `dw-ribbon-${uid}`
  const glowId = `dw-glow-${uid}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <defs>
        <linearGradient id={ringId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="35%" stopColor="#7C3AED" />
          <stop offset="70%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#F0ABFC" />
        </linearGradient>
        <linearGradient id={ribbonId} x1="15" y1="20" x2="49" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="50%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#F0ABFC" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#A855F7" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0A0C19" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Deep Obsidian core matching app_logo.png */}
      <circle cx="32" cy="32" r="30" fill="#0A0C19" />
      <circle cx="32" cy="32" r="24" fill={`url(#${glowId})`} />

      {/* Segmented Arc-Reactor telemetry ring */}
      <circle
        cx="32"
        cy="32"
        r="25"
        stroke={`url(#${ringId})`}
        strokeWidth="3.2"
        strokeDasharray="7.5 3.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="20.5" stroke="#A78BFA" strokeOpacity="0.32" strokeWidth="1" />

      {/* Interlocking DW geometric monogram */}
      <path
        d="M17.5 22.5V41.5H23.2C28.8 41.5 32.4 37.3 32.4 32C32.4 26.7 28.8 22.5 23.2 22.5H17.5Z"
        stroke={`url(#${ribbonId})`}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 24.5L32.8 41.2L37.6 29.8L42.2 41.2L47.2 23.8"
        stroke={`url(#${ribbonId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DiaWellWordmark({
  size = 'md',
  tone = 'auto',
  className,
}: {
  size?: keyof typeof WORDMARK_CLASSES
  tone?: 'auto' | 'light'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-baseline font-[var(--font-display)] font-bold tracking-tight select-none',
        WORDMARK_CLASSES[size],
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

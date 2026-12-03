import { useState } from 'react'
import { cn } from '@/utilities/cn'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface AvatarProps {
  name?: string | null
  src?: string | null
  size?: AvatarSize
  status?: 'online' | 'idle' | null
  className?: string
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
}

function getInitials(name?: string | null): string {
  if (!name) return 'DW'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'DW'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function Avatar({
  name,
  src,
  size = 'md',
  status = null,
  className,
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const showImage = Boolean(src && !imgFailed)

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white select-none',
        'ring-2 ring-[var(--dw-brand-soft-border)] bg-gradient-to-br from-[#312E81] via-[#7C3AED] to-[#A855F7]',
        SIZE_CLASSES[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={name ?? 'User avatar'}
          onError={() => setImgFailed(true)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}

      {status && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-[var(--dw-surface-card)]',
            status === 'online' ? 'bg-[var(--dw-success)]' : 'bg-[var(--dw-warning)]',
          )}
        />
      )}
    </div>
  )
}

import { cn } from '@/utilities/cn'

export interface SkeletonProps {
  variant?: 'text' | 'circle' | 'rounded' | 'rect'
  width?: string | number
  height?: string | number
  className?: string
}

export function Skeleton({
  variant = 'rounded',
  width,
  height,
  className,
}: SkeletonProps) {
  const shapeClass =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'text'
        ? 'rounded-md h-3.5'
        : variant === 'rect'
          ? 'rounded-none'
          : 'rounded-xl'

  return (
    <div
      aria-hidden="true"
      style={{ width, height }}
      className={cn('dw-skeleton border border-[var(--dw-border)]/40', shapeClass, className)}
    />
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('dw-card-surface rounded-[18px] p-5 space-y-4', className)}
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton variant="circle" className="h-10 w-10" />
        <Skeleton variant="rounded" className="h-5 w-24 rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton variant="text" className="h-7 w-2/5" />
        <Skeleton variant="text" className="h-3.5 w-3/5" />
      </div>
      <div className="flex justify-end pt-1">
        <Skeleton variant="text" className="h-3.5 w-20" />
      </div>
    </div>
  )
}

export function SkeletonStatGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  )
}

export function SkeletonTable({
  rows = 5,
  columns = 4,
}: {
  rows?: number
  columns?: number
}) {
  return (
    <div aria-hidden="true" className="space-y-2.5 p-4">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="grid gap-4 rounded-xl border border-[var(--dw-border)]/50 px-3.5 py-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((__, cIdx) => (
            <Skeleton
              key={cIdx}
              variant="text"
              className={cIdx === 0 ? 'w-4/5' : cIdx === columns - 1 ? 'w-1/2 ml-auto' : 'w-2/3'}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

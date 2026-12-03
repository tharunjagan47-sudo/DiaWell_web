import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { cn } from '@/utilities/cn'

export type SortDirection = 'asc' | 'desc'

export interface TableColumn<T> {
  key: string
  header: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  width?: string
  render: (row: T) => ReactNode
}

export interface DataTableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  getRowKey: (row: T, index: number) => string | number
  loading?: boolean
  loadingRows?: number
  compact?: boolean
  striped?: boolean
  sortKey?: string
  sortDirection?: SortDirection
  onSortChange?: (key: string) => void
  onRowClick?: (row: T) => void
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  caption?: string
  footer?: ReactNode
  className?: string
}

export function DataTable<T>({
  columns,
  data,
  getRowKey,
  loading = false,
  loadingRows = 5,
  compact = false,
  striped = false,
  sortKey,
  sortDirection = 'asc',
  onSortChange,
  onRowClick,
  emptyTitle = 'No records available',
  emptyDescription = 'Matching records will appear here once logged or synced.',
  emptyAction,
  caption,
  footer,
  className,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className={cn('dw-card-surface rounded-[18px] overflow-hidden', className)}>
        <SkeletonTable rows={loadingRows} columns={columns.length} />
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={<Inbox className="h-5 w-5" />}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={className}
      />
    )
  }

  return (
    <div className={cn('dw-card-surface rounded-[18px] overflow-hidden', className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/85">
              {columns.map((column) => {
                const isSorted = sortKey === column.key
                const alignClass =
                  column.align === 'right'
                    ? 'text-right'
                    : column.align === 'center'
                      ? 'text-center'
                      : 'text-left'

                return (
                  <th
                    key={column.key}
                    scope="col"
                    style={{ width: column.width }}
                    className={cn(
                      'text-[11px] font-bold uppercase tracking-wider text-[var(--dw-text-secondary)] whitespace-nowrap',
                      compact ? 'px-4 py-2.5' : 'px-5 py-3.5',
                      alignClass,
                    )}
                  >
                    {column.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(column.key)}
                        className={cn(
                          'inline-flex items-center gap-1.5 hover:text-[var(--dw-text-primary)] cursor-pointer transition-colors',
                          column.align === 'right' && 'flex-row-reverse',
                        )}
                      >
                        <span>{column.header}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[var(--dw-brand-primary)]" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-[var(--dw-brand-primary)]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-55" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--dw-border)]/75">
            {data.map((row, index) => (
              <tr
                key={getRowKey(row, index)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'transition-colors duration-100',
                  striped && index % 2 === 1 && 'bg-[var(--dw-bg-secondary)]/35',
                  onRowClick
                    ? 'cursor-pointer hover:bg-[var(--dw-surface-elevated)]/75'
                    : 'hover:bg-[var(--dw-surface-elevated)]/40',
                )}
              >
                {columns.map((column) => {
                  const alignClass =
                    column.align === 'right'
                      ? 'text-right'
                      : column.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  return (
                    <td
                      key={column.key}
                      className={cn(
                        'text-sm text-[var(--dw-text-primary)] align-middle',
                        compact ? 'px-4 py-2.5' : 'px-5 py-3.5',
                        alignClass,
                      )}
                    >
                      {column.render(row)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {footer && (
        <div className="border-t border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/45 px-5 py-3">
          {footer}
        </div>
      )}
    </div>
  )
}

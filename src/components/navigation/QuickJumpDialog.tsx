import { useMemo, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { ROUTE_CATALOG } from '@/routes/routeCatalog'

export interface QuickJumpDialogProps {
  open: boolean
  onClose: () => void
}

export function QuickJumpDialog({ open, onClose }: QuickJumpDialogProps) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const items = ROUTE_CATALOG.filter((route) => !route.path.includes(':'))
    if (!q) return items.slice(0, 12)
    return items.filter(
      (route) =>
        route.title.toLowerCase().includes(q) ||
        route.section.toLowerCase().includes(q) ||
        route.path.toLowerCase().includes(q) ||
        route.androidScreen.toLowerCase().includes(q),
    )
  }, [query])

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Quick Navigation"
      description="Jump directly to any DiaWell workspace route, screen blueprint, or clinical flow."
      size="lg"
    >
      <div className="space-y-4">
        <Input
          placeholder="Search routes, Android screens, or domains (e.g. glucose, meds, jarvis)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          autoFocus
        />

        <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--dw-text-muted)]">
              No matching screens found for "{query}".
            </p>
          ) : (
            filtered.map((route) => {
              const Icon = route.icon
              return (
                <button
                  key={route.path}
                  type="button"
                  onClick={() => {
                    navigate(route.path)
                    setQuery('')
                    onClose()
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors hover:border-[var(--dw-border)] hover:bg-[var(--dw-surface-elevated)] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-primary)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--dw-text-primary)]">
                          {route.title}
                        </span>
                        <Badge tone="neutral" size="sm">
                          {route.section}
                        </Badge>
                      </div>
                      <p className="truncate font-[var(--font-mono)] text-[11px] text-[var(--dw-text-muted)]">
                        {route.path} · {route.androidScreen}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--dw-text-muted)]" />
                </button>
              )
            })
          )}
        </div>
      </div>
    </Dialog>
  )
}

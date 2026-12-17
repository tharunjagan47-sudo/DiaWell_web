import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, Lock, LogOut, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { DiaWellLogo } from '@/components/brand/DiaWellLogo'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/hooks/useAuth'
import { isNavItemActive, ROUTES, WORKSPACE_NAV_SECTIONS } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

export interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  onRequestLogout: () => void
  onRequestLock: () => void
}

function SidebarNavContent({
  collapsed,
  onNavigate,
  onRequestLogout,
  onRequestLock,
}: {
  collapsed: boolean
  onNavigate?: () => void
  onRequestLogout: () => void
  onRequestLock: () => void
}) {
  const { pathname } = useLocation()
  const { session, role } = useAuth()

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {WORKSPACE_NAV_SECTIONS.map((section) => (
          <div key={section.id} className="space-y-1.5">
            {!collapsed && (
              <p className="px-3 text-[10.5px] font-bold uppercase tracking-wider text-[var(--dw-text-muted)]">
                {section.label}
              </p>
            )}

            <nav aria-label={section.label} className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = isNavItemActive(pathname, item)

                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'group relative flex items-center rounded-xl transition-all duration-150',
                      collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5',
                      active
                        ? 'dw-brand-gradient text-white shadow-[var(--dw-shadow-brand)]'
                        : 'text-[var(--dw-text-secondary)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)]',
                    )}
                  >
                    <div className={cn('flex items-center min-w-0', !collapsed && 'gap-3')}>
                      <Icon
                        className={cn(
                          'h-4.5 w-4.5 shrink-0 transition-transform duration-150 group-hover:scale-105',
                          active
                            ? 'text-white'
                            : 'text-[var(--dw-text-muted)] group-hover:text-[var(--dw-brand-primary)]',
                        )}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <span className="truncate text-[13.5px] font-semibold">{item.label}</span>
                      )}
                    </div>

                    {!collapsed && item.badge && (
                      <span
                        className={cn(
                          'rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-soft-text)]',
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Patient Session Footer */}
      <div className="border-t border-[var(--dw-border)] p-3 space-y-2">
        {!collapsed ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/70 p-2.5">
            <Avatar
              name={session?.fullName ?? 'Patient'}
              src={session?.profilePhotoUrl}
              size="sm"
              status="online"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[var(--dw-text-primary)]">
                {session?.fullName || 'Patient'}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="truncate text-[11px] text-[var(--dw-text-muted)]">
                  {session?.diabetesType ?? 'Patient Account'}
                </span>
                {role && (
                  <Badge tone="brand" size="sm" className="capitalize">
                    {role}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <Avatar
              name={session?.fullName ?? 'Patient'}
              src={session?.profilePhotoUrl}
              size="sm"
              status="online"
            />
          </div>
        )}

        <div className={cn('flex gap-1.5', collapsed ? 'flex-col items-center' : 'items-center')}>
          <button
            type="button"
            onClick={onRequestLock}
            title="Lock Session"
            className={cn(
              'inline-flex items-center justify-center rounded-xl border border-[var(--dw-border)] bg-transparent text-xs font-semibold text-[var(--dw-text-secondary)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)] transition-colors cursor-pointer',
              collapsed ? 'h-9 w-9' : 'flex-1 gap-1.5 py-2 px-2.5',
            )}
          >
            <Lock className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Lock</span>}
          </button>

          <button
            type="button"
            onClick={onRequestLogout}
            title="Log Out"
            className={cn(
              'inline-flex items-center justify-center rounded-xl border border-[var(--dw-danger-border)] bg-[var(--dw-danger-bg)]/50 text-xs font-semibold text-[var(--dw-danger-text)] hover:bg-[var(--dw-danger-bg)] transition-colors cursor-pointer',
              collapsed ? 'h-9 w-9' : 'flex-1 gap-1.5 py-2 px-2.5',
            )}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onRequestLogout,
  onRequestLock,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [mobileOpen, onCloseMobile])

  return (
    <>
      {/* Tablet & Desktop Persistent Sidebar / Rail */}
      <aside
        aria-label="Primary Sidebar Navigation"
        className={cn(
          'hidden md:flex print:hidden fixed inset-y-0 left-0 z-30 flex-col border-r border-[var(--dw-border)] bg-[var(--dw-surface-card)]/95 backdrop-blur-md transition-[width] duration-200',
          collapsed ? 'w-[76px]' : 'w-[260px]',
        )}
      >
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b border-[var(--dw-border)]',
            collapsed ? 'justify-center px-2' : 'justify-between px-4',
          )}
        >
          <Link to={ROUTES.HOME} className="focus:outline-none">
            <DiaWellLogo size="sm" showWordmark={!collapsed} showTagline={!collapsed} />
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--dw-text-muted)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)] cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="hidden lg:flex justify-center border-b border-[var(--dw-border)] py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--dw-text-muted)] hover:bg-[var(--dw-surface-elevated)] hover:text-[var(--dw-text-primary)] cursor-pointer transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <SidebarNavContent
          collapsed={collapsed}
          onRequestLogout={onRequestLogout}
          onRequestLock={onRequestLock}
        />
      </aside>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden print:hidden" role="presentation">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <aside
            aria-label="Mobile Navigation Drawer"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--dw-border)] bg-[var(--dw-surface-card)] shadow-[var(--dw-shadow-elevated)]"
          >
            <div className="flex h-16 items-center justify-between border-b border-[var(--dw-border)] px-4">
              <Link to={ROUTES.HOME} onClick={onCloseMobile}>
                <DiaWellLogo size="sm" showWordmark showTagline />
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--dw-text-secondary)] hover:bg-[var(--dw-surface-elevated)] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <SidebarNavContent
              collapsed={false}
              onNavigate={onCloseMobile}
              onRequestLogout={() => {
                onCloseMobile()
                onRequestLogout()
              }}
              onRequestLock={() => {
                onCloseMobile()
                onRequestLock()
              }}
            />
          </aside>
        </div>
      )}
    </>
  )
}

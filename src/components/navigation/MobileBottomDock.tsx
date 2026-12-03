import { Link, useLocation } from 'react-router-dom'
import { isNavItemActive, MOBILE_DOCK_TABS } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

export function MobileBottomDock() {
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3 pt-1 md:hidden pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-center justify-around rounded-full dw-glass-surface px-1.5 py-1.5 shadow-[var(--dw-shadow-elevated)]">
        {MOBILE_DOCK_TABS.map((tab) => {
          const Icon = tab.icon
          const active = isNavItemActive(pathname, tab)

          return (
            <Link
              key={tab.id}
              to={tab.to}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 px-2 transition-all duration-150',
                active
                  ? 'dw-brand-gradient text-white shadow-sm'
                  : 'text-[var(--dw-text-secondary)] hover:text-[var(--dw-text-primary)]',
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="text-[10px] font-bold leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

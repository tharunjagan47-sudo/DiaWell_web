import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isNavItemActive, MOBILE_DOCK_TABS } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

/**
 * Custom DIVA AI Robot vector icon matching Android's `res/drawable/ic_nav_ai.xml`.
 */
function DivaNavRobotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="3.5 1 13.5 11" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.38,1.5L10.88,1.5L10.88,1.59L11.72,1.69L12.28,2.16L12.38,2.44L13.78,2.62L13.78,2.72L14.62,2.91L15.75,3.66L15.75,3.84L15.94,3.94L16.12,4.31L16.22,4.97L16.31,4.97L16.41,7.97L16.31,7.97L16.31,8.81L16.22,8.81L16.12,9.38L15.38,10.22L14.62,10.59L13.59,10.78L13.59,10.88L13.12,10.88L13.12,10.97L11.34,11.06L11.34,11.16L8.91,11.16L8.91,11.06L7.88,11.06L7.88,10.97L7.12,10.97L7.12,10.88L5.91,10.69L5.72,10.5L5.44,10.5L4.88,10.22L4.22,9.56L4.03,8.72L3.94,8.72L3.94,7.97L3.84,7.97L3.84,5.72L3.94,5.72L4.03,4.59L4.12,4.59L4.31,3.94L4.78,3.38L4.97,3.38L5.06,3.19L5.62,2.91L6.94,2.62L6.94,2.53L7.88,2.44L7.97,2.16L8.34,1.78L8.81,1.69L8.81,1.59L9.38,1.59ZM8.25,3.84L6.47,4.12L6.47,4.22L5.44,4.5L4.88,4.97L4.69,5.62L4.59,5.62L4.5,7.78L4.59,7.78L4.59,8.53L4.69,8.53L4.78,9.19L4.97,9.28L5.16,9.66L5.91,10.03L6.19,10.03L6.19,10.12L7.5,10.31L7.5,10.41L11.91,10.5L11.91,10.41L12.75,10.41L12.75,10.31L14.06,10.12L14.06,10.03L14.81,9.84L15.38,9.38L15.56,9.0L15.56,8.62L15.66,8.62L15.75,6.38L15.66,6.38L15.56,5.34L15.0,4.59L14.06,4.31L14.06,4.22L12.75,4.03L12.75,3.94L12.09,3.94L12.09,3.84ZM7.41,6.28L7.88,6.38L8.25,6.66L8.34,6.84L8.25,7.41L7.97,7.31L7.78,6.84L7.22,6.84L7.03,7.31L6.84,7.41L6.66,7.31L6.75,6.66ZM12.66,6.28L13.41,6.56L13.41,6.75L13.59,6.84L13.5,7.41L13.31,7.41L13.12,6.94L12.94,6.84L12.47,6.84L12.28,7.03L12.28,7.31L12.09,7.41L11.81,7.22L12.0,6.66ZM9.0,8.25L9.28,8.25L9.38,8.44L9.75,8.62L10.5,8.62L10.88,8.44L10.97,8.25L11.25,8.25L11.34,8.53L10.78,9.09L9.84,9.19L9.0,8.72L8.91,8.53Z"
      />
    </svg>
  )
}

/**
 * Simple, reliable mobile bottom navigation bar with a curved top edge
 * and a raised center floating action button for DIVA AI.
 */
export function MobileBottomDock() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return
    const vv = window.visualViewport
    const check = () => setIsKeyboardOpen(window.innerHeight - vv.height > 140)
    vv.addEventListener('resize', check)
    return () => vv.removeEventListener('resize', check)
  }, [])

  const handleTabClick = (to: string) => {
    if (pathname === to) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate(to)
    }
  }

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 md:hidden print:hidden transition-all duration-200',
        isKeyboardOpen ? 'translate-y-24 opacity-0 pointer-events-none' : 'pointer-events-auto',
      )}
    >
      <div className="relative mx-auto w-full max-w-[520px]">
        {/* Curved background bar */}
        <svg
          viewBox="0 0 400 76"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none block h-[72px] w-full drop-shadow-[0_-6px_18px_rgba(15,23,42,0.12)] dark:drop-shadow-[0_-8px_24px_rgba(0,0,0,0.65)]"
        >
          <path
            d="M0,0 Q200,22 400,0 L400,76 L0,76 Z"
            className="fill-white/95 dark:fill-[#18181B]"
          />
          <path
            d="M0,0 Q200,22 400,0"
            fill="none"
            strokeWidth="1"
            className="stroke-slate-200/80 dark:stroke-white/10"
          />
        </svg>

        {/* Safe-area bottom fill */}
        <div className="h-[env(safe-area-inset-bottom,0px)] w-full bg-white/95 dark:bg-[#18181B]" />

        {/* Tab buttons */}
        <div
          role="tablist"
          aria-label="Mobile Navigation Tabs"
          className="absolute inset-x-0 top-0 flex h-[72px] items-center justify-around px-2"
        >
          {MOBILE_DOCK_TABS.map((tab, index) => {
            const Icon = tab.icon
            const active = isNavItemActive(pathname, tab)
            const displayText = tab.shortLabel ?? tab.label
            const isCenterAi = index === 2 || tab.id === 'assistant'

            if (isCenterAi) {
              return (
                <div key={tab.id} className="flex flex-1 items-center justify-center">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={tab.label}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleTabClick(tab.to)}
                    className={cn(
                      '-mt-9 flex h-14 w-14 items-center justify-center rounded-full text-white transition-transform duration-150 active:scale-95',
                      'bg-gradient-to-br from-[#7C3AED] to-[#5B21B6]',
                      'shadow-[0_8px_24px_rgba(124,58,237,0.5)] ring-4 ring-white/90 dark:ring-[#18181B]',
                      active && 'scale-105 shadow-[0_10px_28px_rgba(124,58,237,0.7)]',
                    )}
                  >
                    <DivaNavRobotIcon className="h-8 w-8 shrink-0" />
                  </button>
                </div>
              )
            }

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleTabClick(tab.to)}
                className={cn(
                  'flex h-full flex-1 flex-col items-center justify-center gap-1 pt-2 transition-colors duration-150 active:scale-95',
                  active
                    ? 'text-[#6D28D9] dark:text-[#818CF8]'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
                )}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className={cn('text-[11px] leading-none', active ? 'font-bold' : 'font-medium')}>
                  {displayText}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

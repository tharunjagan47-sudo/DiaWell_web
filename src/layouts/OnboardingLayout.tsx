import { Moon, Palette, ShieldCheck, Sun } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { DiaWellLogo } from '@/components/brand/DiaWellLogo'
import { Badge } from '@/components/ui/Badge'
import { IconButton } from '@/components/ui/Button'
import { useTheme } from '@/hooks/useTheme'
import { ROUTES } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

const ONBOARDING_STEPS = [
  { path: ROUTES.ONBOARDING, label: 'Welcome Tour', step: 1 },
  { path: ROUTES.SETUP_PROFILE, label: 'Patient Profile', step: 2 },
  { path: ROUTES.SETUP_HEALTH_PREFS, label: 'Health Preferences', step: 3 },
] as const

export function OnboardingLayout() {
  const { pathname } = useLocation()
  const { isDark, toggleTheme } = useTheme()

  const activeStepIndex = ONBOARDING_STEPS.findIndex((s) => s.path === pathname)

  return (
    <div className="min-h-screen bg-[var(--dw-bg-canvas)] text-[var(--dw-text-primary)] flex flex-col">
      <header className="border-b border-[var(--dw-border)] bg-[var(--dw-surface-glass-strong)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to={ROUTES.DESIGN_SYSTEM}>
            <DiaWellLogo size="sm" showWordmark />
          </Link>

          <nav aria-label="Onboarding Steps" className="hidden md:flex items-center gap-2">
            {ONBOARDING_STEPS.map((item, idx) => {
              const current = idx === activeStepIndex
              const completed = activeStepIndex > idx
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                    current
                      ? 'border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-soft-text)]'
                      : completed
                        ? 'border-[var(--dw-success-border)] bg-[var(--dw-success-bg)] text-[var(--dw-success-text)]'
                        : 'border-[var(--dw-border)] text-[var(--dw-text-muted)] hover:text-[var(--dw-text-primary)]',
                  )}
                >
                  <span>0{item.step}</span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Badge tone="brand" size="sm" className="hidden sm:inline-flex">
              Guided Setup
            </Badge>
            <Link to={ROUTES.DESIGN_SYSTEM}>
              <IconButton aria-label="Design System" variant="ghost" size="sm" pill={false}>
                <Palette className="h-4 w-4" />
              </IconButton>
            </Link>
            <IconButton
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              variant="secondary"
              size="sm"
              onClick={toggleTheme}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </IconButton>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-[var(--dw-border)] py-4 text-center text-xs text-[var(--dw-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--dw-success)]" />
          Personalized to your clinical diabetes profile
        </span>
      </footer>
    </div>
  )
}

import { ArrowRight, Moon, Sun } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { DiaWellLogo } from '@/components/brand/DiaWellLogo'
import { Button, IconButton } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { ROUTES } from '@/routes/routeCatalog'

export function MainLayout() {
  const { isDark, toggleTheme } = useTheme()
  const { isAuthenticated, accessState } = useAuth()

  const workspaceTarget =
    accessState === 'onboarding_profile'
      ? ROUTES.SETUP_PROFILE
      : accessState === 'locked'
        ? ROUTES.APP_LOCK
        : ROUTES.HOME

  return (
    <div className="min-h-screen bg-[var(--dw-bg-canvas)] text-[var(--dw-text-primary)] flex flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-gradient-to-b from-[#7C3AED]/10 via-[#1E1B4B]/5 to-transparent"
      />

      <header className="sticky top-0 z-20 border-b border-[var(--dw-border)] bg-[var(--dw-surface-glass-strong)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to={ROUTES.ROOT}>
            <DiaWellLogo size="sm" showWordmark showTagline />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <Link to={workspaceTarget}>
                <Button
                  variant="primary"
                  size="sm"
                  pill
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Open Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to={ROUTES.LOGIN} className="hidden sm:inline-block">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>

                <Link to={ROUTES.SIGNUP}>
                  <Button
                    variant="primary"
                    size="sm"
                    pill
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Create Account
                  </Button>
                </Link>
              </>
            )}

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

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}

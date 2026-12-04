import {
  Bell,
  Droplets,
  Menu,
  Moon,
  Palette,
  Plus,
  Search,
  Sun,
  Utensils,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { DiaWellLogo } from '@/components/brand/DiaWellLogo'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button, IconButton } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { resolveRouteMeta, ROUTES } from '@/routes/routeCatalog'

export interface NavbarProps {
  onOpenMobileMenu: () => void
  onOpenQuickCommand?: () => void
}

export function Navbar({ onOpenMobileMenu, onOpenQuickCommand }: NavbarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useTheme()
  const { session } = useAuth()

  const routeMeta = resolveRouteMeta(pathname)

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--dw-border)] bg-[var(--dw-surface-glass-strong)] px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile Drawer Trigger + Context Title */}
      <div className="flex items-center gap-3 min-w-0">
        <IconButton
          aria-label="Open navigation menu"
          variant="secondary"
          size="md"
          pill={false}
          onClick={onOpenMobileMenu}
          className="md:hidden"
        >
          <Menu className="h-4.5 w-4.5" />
        </IconButton>

        <Link to={ROUTES.HOME} className="md:hidden shrink-0">
          <DiaWellLogo size="xs" showWordmark={false} />
        </Link>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-bold tracking-tight text-[var(--dw-text-primary)] sm:text-base">
              {routeMeta.title}
            </h1>
            <Badge tone="brand" size="sm" className="hidden sm:inline-flex">
              {routeMeta.section}
            </Badge>
          </div>
          <p className="hidden truncate text-xs text-[var(--dw-text-muted)] lg:block">
            {routeMeta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Clinical Quick Actions + Search + Theme + Alerts + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {onOpenQuickCommand && (
          <button
            type="button"
            onClick={onOpenQuickCommand}
            className="hidden sm:inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-surface-input)] px-3 text-xs text-[var(--dw-text-secondary)] hover:border-[var(--dw-brand-primary)] hover:text-[var(--dw-text-primary)] cursor-pointer transition-colors"
          >
            <Search className="h-3.5 w-3.5 text-[var(--dw-text-muted)]" />
            <span>Quick Jump</span>
            <kbd className="rounded border border-[var(--dw-border)] bg-[var(--dw-surface-card)] px-1.5 py-0.5 font-[var(--font-mono)] text-[10px] text-[var(--dw-text-muted)]">
              Ctrl K
            </kbd>
          </button>
        )}

        <span className="hidden md:inline-flex">
          <Button
            variant="soft"
            size="sm"
            leftIcon={<Droplets className="h-3.5 w-3.5" />}
            onClick={() => navigate(ROUTES.GLUCOSE_LOG)}
          >
            Log Glucose
          </Button>
        </span>

        <span className="hidden lg:inline-flex">
          <Button
            variant="primary"
            size="sm"
            pill
            leftIcon={<Utensils className="h-3.5 w-3.5" />}
            onClick={() => navigate(ROUTES.DIET)}
          >
            Snap Food
          </Button>
        </span>

        <IconButton
          aria-label="Quick Log Glucose"
          variant="secondary"
          size="sm"
          onClick={() => navigate(ROUTES.GLUCOSE_LOG)}
          className="md:hidden"
        >
          <Plus className="h-4 w-4" />
        </IconButton>

        <IconButton
          aria-label="Design System Studio"
          variant="ghost"
          size="sm"
          pill={false}
          onClick={() => navigate(ROUTES.DESIGN_SYSTEM)}
          className="hidden sm:inline-flex"
        >
          <Palette className="h-4 w-4" />
        </IconButton>

        <Link to={ROUTES.NOTIFICATIONS} aria-label="View notifications" className="relative">
          <IconButton aria-label="Notifications" variant="secondary" size="sm">
            <Bell className="h-4 w-4" />
          </IconButton>
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[var(--dw-danger)] ring-2 ring-[var(--dw-surface-card)]"
          />
        </Link>

        <IconButton
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          variant="secondary"
          size="sm"
          onClick={toggleTheme}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </IconButton>

        <Link
          to={ROUTES.SETTINGS_PROFILE}
          aria-label="Patient profile"
          className="hidden sm:inline-flex items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dw-brand-primary)]"
        >
          <Avatar
            name={session?.fullName ?? 'Patient'}
            src={session?.profilePhotoUrl}
            size="sm"
          />
        </Link>
      </div>
    </header>
  )
}

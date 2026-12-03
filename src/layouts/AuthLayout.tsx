import { Activity, Moon, Palette, ShieldCheck, Sun, Utensils } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { DiaWellLogo } from '@/components/brand/DiaWellLogo'
import { Badge } from '@/components/ui/Badge'
import { IconButton } from '@/components/ui/Button'
import { useTheme } from '@/hooks/useTheme'
import { ROUTES } from '@/routes/routeCatalog'

const CLINICAL_PILLARS = [
  {
    icon: Activity,
    title: 'Precision Glucose Intelligence',
    description: 'Fasting, post-meal & trend telemetry built for steady glycemic control.',
  },
  {
    icon: Utensils,
    title: 'Smart Diet & Snap Food AI',
    description: 'Calibrated carbohydrate, GI impact, and calorie analysis from meal logs.',
  },
  {
    icon: ShieldCheck,
    title: 'Medication & Privacy Guard',
    description: 'Consistent dose adherence tracking with end-to-end private patient storage.',
  },
] as const

export function AuthLayout() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-[var(--dw-bg-canvas)] text-[var(--dw-text-primary)] grid lg:grid-cols-12">
      {/* Desktop Split-Screen Brand Panel */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between dw-hero-gradient p-10 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#10B981]/20 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link to={ROUTES.DESIGN_SYSTEM}>
            <DiaWellLogo size="md" showWordmark showTagline wordmarkTone="light" />
          </Link>
          <Badge tone="brand" className="bg-white/15 border-white/25 text-white">
            Patient Care Portal
          </Badge>
        </div>

        <div className="relative z-10 my-auto space-y-8 py-10">
          <div className="space-y-3">
            <h2 className="font-[var(--font-display)] text-3xl font-bold leading-tight tracking-tight">
              Eat Smart. Track Better. Live Well.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-violet-100/85">
              Powered by high-precision glucose intelligence and smart daily routines adapted for
              desktop, tablet, and mobile browsers.
            </p>
          </div>

          <div className="space-y-4">
            {CLINICAL_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
                >
                  <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#F0ABFC]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{pillar.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-violet-100/80">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-violet-100/80">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#6EE7B7]" />
            Designed around your wellbeing
          </span>
          <Link to={ROUTES.DESIGN_SYSTEM} className="font-semibold text-white hover:underline">
            View Design System
          </Link>
        </div>
      </aside>

      {/* Main Form Region */}
      <main className="lg:col-span-7 flex flex-col justify-between px-4 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          <Link to={ROUTES.DESIGN_SYSTEM} className="lg:hidden">
            <DiaWellLogo size="sm" showWordmark />
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <Link to={ROUTES.DESIGN_SYSTEM}>
              <IconButton aria-label="Open Design System" variant="ghost" size="sm" pill={false}>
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

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <Outlet />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--dw-text-muted)]">
          <span>Your personal information stays private.</span>
          <Link to={ROUTES.PUBLIC_PRIVACY} className="hover:text-[var(--dw-brand-primary)]">
            Privacy Policy
          </Link>
          <Link to={ROUTES.PUBLIC_TERMS} className="hover:text-[var(--dw-brand-primary)]">
            Terms of Use
          </Link>
        </div>
      </main>
    </div>
  )
}

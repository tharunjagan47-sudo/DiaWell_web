import { Activity, ArrowRight, Bell, CheckCircle2, Sparkles, Utensils } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { sessionManager } from '@/data/local/sessionManager'
import { ROUTES } from '@/routes/routeCatalog'

const ONBOARDING_PILLARS = [
  {
    step: '01',
    icon: Utensils,
    accentClass: 'bg-[#7C3AED]/12 text-[#7C3AED] border-[#7C3AED]/25',
    title: 'AI Food & Glycemic Intelligence',
    description:
      'Snap meal photos with vision AI or search Indian & global nutrition databases calibrated for glycemic impact.',
    highlights: ['Carbohydrate & fiber breakdown', 'Meal-window calorie goals', 'GI risk indicators'],
  },
  {
    step: '02',
    icon: Bell,
    accentClass: 'bg-[#10B981]/12 text-[#10B981] border-[#10B981]/25',
    title: 'Consistent Medication & Logs',
    description:
      'Stay aligned with prescribed doses, meal timings, fasting glucose checks, and daily physical activity.',
    highlights: ['Meal-linked dose schedules', 'Snooze & adherence tracking', 'Glucose trend context'],
  },
  {
    step: '03',
    icon: Activity,
    accentClass: 'bg-[#0EA5E9]/12 text-[#0EA5E9] border-[#0EA5E9]/25',
    title: 'Weekly Reports & DIVA Coach',
    description:
      'Review structured 7-day stability reports, export clinician summaries, and ask DIVA AI with your live metrics.',
    highlights: ['7-day time-in-range trends', 'Exportable medical summaries', 'Context-aware AI coach'],
  },
] as const

export function OnboardingPage() {
  const navigate = useNavigate()

  const handleGetStarted = () => {
    sessionManager.setOnboardingCompleted()
    navigate(ROUTES.SIGNUP)
  }

  const handleSignIn = () => {
    sessionManager.setOnboardingCompleted()
    navigate(ROUTES.LOGIN)
  }

  return (
    <div className="dw-animate-pop-in space-y-6">
      <Card variant="hero" padding="lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2.5">
            <Badge tone="brand" className="bg-white/15 border-white/25 text-white">
              <Sparkles className="mr-1 h-3 w-3" />
              Welcome to DiaWell Care
            </Badge>
            <h1 className="font-[var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl">
              Eat Smart. Track Better. Live Well.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-violet-100/85">
              Your complete diabetes companion connecting glucose telemetry, meal logging, medication
              adherence, and Dr. JARVIS / DIVA guidance across Android and web.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="self-start bg-white/15 border-white/25 text-white hover:bg-white/25 shrink-0"
            onClick={handleSignIn}
          >
            Skip to Sign In
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {ONBOARDING_PILLARS.map((pillar) => {
          const Icon = pillar.icon
          return (
            <Card key={pillar.step} padding="md" className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${pillar.accentClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-[var(--font-mono)] text-xs font-bold text-[var(--dw-text-muted)]">
                    STEP {pillar.step}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-base font-bold text-[var(--dw-text-primary)]">{pillar.title}</h2>
                  <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
                    {pillar.description}
                  </p>
                </div>
              </div>

              <ul className="space-y-1.5 border-t border-[var(--dw-border)] pt-3">
                {pillar.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-[11.5px] font-medium text-[var(--dw-text-secondary)]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--dw-success)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-[var(--dw-text-muted)]">
          Already have an account from Android?{' '}
          <Link
            to={ROUTES.LOGIN}
            onClick={() => sessionManager.setOnboardingCompleted()}
            className="font-bold text-[var(--dw-brand-primary)] hover:underline"
          >
            Sign in with your existing credentials
          </Link>
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={handleSignIn}>
            I Already Have an Account
          </Button>
          <Button
            variant="primary"
            pill
            shimmer
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={handleGetStarted}
          >
            Get Started
          </Button>
        </div>
      </div>
    </div>
  )
}

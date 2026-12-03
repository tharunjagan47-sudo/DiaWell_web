import {
  Activity,
  ArrowRight,
  Bot,
  CalendarClock,
  Droplets,
  Layers,
  Pill,
  Server,
  Shield,
  Utensils,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { DataTable, type TableColumn } from '@/components/ui/Table'
import { resolveRouteMeta, ROUTES } from '@/routes/routeCatalog'

interface BlueprintRow {
  id: string
  area: string
  endpoint: string
  androidSource: string
  adaptation: string
}

const TABLE_COLUMNS: TableColumn<BlueprintRow>[] = [
  {
    key: 'area',
    header: 'Module Surface',
    render: (row) => <span className="font-semibold text-[var(--dw-text-primary)]">{row.area}</span>,
  },
  {
    key: 'endpoint',
    header: 'Mapped PHP Endpoint',
    render: (row) => (
      <code className="rounded-md bg-[var(--dw-bg-secondary)] px-2 py-0.5 font-[var(--font-mono)] text-xs text-[var(--dw-brand-soft-text)]">
        {row.endpoint}
      </code>
    ),
  },
  {
    key: 'androidSource',
    header: 'Android Reference',
    render: (row) => (
      <span className="text-xs text-[var(--dw-text-secondary)]">{row.androidSource}</span>
    ),
  },
  {
    key: 'adaptation',
    header: 'Desktop & Tablet Strategy',
    render: (row) => (
      <span className="text-xs text-[var(--dw-text-muted)]">{row.adaptation}</span>
    ),
  },
]

export function HomeBlueprintPage() {
  const navigate = useNavigate()

  return (
    <div className="dw-animate-pop-in space-y-6">
      {/* Desktop Hero Welcome Banner adapted from HomeScreen.kt */}
      <Card variant="hero" padding="lg">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="success" className="bg-white/15 border-white/25 text-white" dot>
                Patient Care Workspace
              </Badge>
              <Badge tone="neutral" className="bg-white/10 border-white/20 text-violet-100">
                Responsive Layout Preview
              </Badge>
            </div>
            <h2 className="font-[var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl">
              Patient Dashboard Shell Ready
            </h2>
            <p className="max-w-2xl text-sm text-violet-100/85">
              Adapted from Android&apos;s stacked mobile scroll into a responsive 4-column bento
              grid on desktop, 2-column grid on tablet rail, and frosted bottom dock on mobile.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to={ROUTES.GLUCOSE_LOG}>
              <Button
                variant="secondary"
                className="bg-white/15 border-white/25 text-white hover:bg-white/25"
                leftIcon={<Droplets className="h-4 w-4" />}
              >
                Log Glucose
              </Button>
            </Link>
            <Link to={ROUTES.DESIGN_SYSTEM}>
              <Button
                variant="primary"
                shimmer
                className="border-white/30"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Inspect UI Kit
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Adapted 4-Up Desktop Bento Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Glucose Readings"
          value="History & Log"
          subtitle="7d / 30d / 3m trends"
          statusText="Target Zone"
          statusTone="success"
          accentTone="brand"
          icon={<Droplets className="h-5 w-5" />}
          actionLabel="Open History"
          onActionClick={() => navigate(ROUTES.GLUCOSE_HISTORY)}
        />
        <StatCard
          title="Diet & Snap Food"
          value="AI + Macro Plan"
          subtitle="Meal catalog & daily logs"
          statusText="Qwen Vision"
          statusTone="info"
          accentTone="info"
          icon={<Utensils className="h-5 w-5" />}
          actionLabel="Open Diet"
          onActionClick={() => navigate(ROUTES.DIET)}
        />
        <StatCard
          title="Medications"
          value="Schedule & Alerts"
          subtitle="Taken / snoozed / missed logs"
          statusText="Reminders"
          statusTone="warning"
          accentTone="warning"
          icon={<Pill className="h-5 w-5" />}
          actionLabel="Open Meds"
          onActionClick={() => navigate(ROUTES.MEDS)}
        />
        <StatCard
          title="Weekly Adherence"
          value="Reports & Export"
          subtitle="Combined glucose, meals & activity"
          statusText="CSV / Print"
          statusTone="brand"
          accentTone="brand"
          icon={<Activity className="h-5 w-5" />}
          actionLabel="Open Reports"
          onActionClick={() => navigate(ROUTES.REPORTS)}
        />
      </div>

      {/* Multi-column Desktop Grid replacing single-column phone stack */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Care Domains & Route Coverage"
            description="Every patient screen from DiaWell Android is routed inside the adaptive AppShellLayout."
            action={
              <Badge tone="brand" dot>
                Patient Guard Active
              </Badge>
            }
          />
          <CardBody>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Glucose History', to: ROUTES.GLUCOSE_HISTORY, icon: Droplets },
                { label: 'Daily Diet Plan', to: ROUTES.DIET, icon: Utensils },
                { label: 'Dr. JARVIS AI Chat', to: ROUTES.ASSISTANT, icon: Bot },
                { label: 'Medication Schedule', to: ROUTES.MEDS, icon: CalendarClock },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center justify-between rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/60 px-4 py-3 text-sm font-semibold text-[var(--dw-text-primary)] hover:border-[var(--dw-brand-primary)] hover:bg-[var(--dw-surface-elevated)] transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[var(--dw-brand-primary)]" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[var(--dw-text-muted)]" />
                  </Link>
                )
              })}
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Layout & Role Contract"
            description="Architecture guarantees before feature wiring begins."
          />
          <CardBody className="space-y-3 text-xs text-[var(--dw-text-secondary)]">
            <div className="flex items-start gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 p-3">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[var(--dw-brand-primary)]" />
              <div>
                <p className="font-semibold text-[var(--dw-text-primary)]">Viewport Adaptation</p>
                <p className="mt-0.5 leading-relaxed">
                  Desktop renders a collapsible 260px sidebar + multi-column grids; tablets snap to a
                  76px navigation rail; mobile browsers use the 5-tab bottom dock + drawer.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 p-3">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[var(--dw-success)]" />
              <div>
                <p className="font-semibold text-[var(--dw-text-primary)]">Role & Session States</p>
                <p className="mt-0.5 leading-relaxed">
                  RouteGuard enforces guest, onboarding_profile, locked, and authenticated patient
                  states matching Android&apos;s SessionManager and login.php flow.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

export function ScreenBlueprintPage() {
  const { pathname } = useLocation()
  const meta = resolveRouteMeta(pathname)
  const Icon = meta.icon

  const rows: BlueprintRow[] = meta.endpoints.map((endpoint, idx) => ({
    id: `${meta.path}-${idx}`,
    area: meta.title,
    endpoint,
    androidSource: meta.androidScreen,
    adaptation: 'Fluid desktop multi-column container · tablet rail · mobile dock/drawer',
  }))

  return (
    <div className="dw-animate-pop-in space-y-6">
      <Card padding="lg">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-primary)]">
              <Icon className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{meta.section}</Badge>
                <Badge tone="info" dot>
                  Layout Scaffold Ready
                </Badge>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)] sm:text-2xl">
                {meta.title}
              </h2>
              <p className="max-w-2xl text-sm text-[var(--dw-text-secondary)]">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link to={ROUTES.HOME}>
              <Button variant="secondary" size="sm">
                Back to Dashboard
              </Button>
            </Link>
            <Link to={ROUTES.DESIGN_SYSTEM}>
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Design System
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <DataTable
        columns={TABLE_COLUMNS}
        data={rows}
        getRowKey={(row) => row.id}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dw-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <Server className="h-3.5 w-3.5 text-[var(--dw-brand-primary)]" />
              Allowed Access States: {meta.allowedStates.join(', ')}
            </span>
            <span className="font-[var(--font-mono)] text-[var(--dw-text-muted)]">
              Route: {pathname}
            </span>
          </div>
        }
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Droplets,
  Lock,
  Mail,
  Monitor,
  Moon,
  Pill,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Utensils,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { DiaWellEmblem, DiaWellWordmark } from '@/components/brand/DiaWellLogo'
import { Avatar } from '@/components/ui/Avatar'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog'
import {
  Input,
  SegmentedControl,
  Select,
  Switch,
  Textarea,
  type SegmentedOption,
} from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { DataTable, type SortDirection, type TableColumn } from '@/components/ui/Table'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/hooks/useToast'
import { ROUTE_CATALOG, ROUTES } from '@/routes/routeCatalog'
import type { AuthAccessState } from '@/types/api'
import {
  SEMANTIC_PALETTE_TOKENS,
  SPACING_AND_RADII,
  TYPOGRAPHY_SCALE,
  type ThemeMode,
} from '@/utilities/designTokens'

interface SampleGlucoseRow {
  id: number
  timestamp: string
  reading: number
  context: string
  status: 'Normal' | 'Elevated' | 'Low'
  notes: string
}

const SAMPLE_READINGS: SampleGlucoseRow[] = [
  {
    id: 1,
    timestamp: 'Today, 07:30 AM',
    reading: 98,
    context: 'Fasting',
    status: 'Normal',
    notes: 'Pre-breakfast baseline',
  },
  {
    id: 2,
    timestamp: 'Today, 01:45 PM',
    reading: 148,
    context: 'Post-Meal (2h)',
    status: 'Elevated',
    notes: 'After quinoa bowl & dal',
  },
  {
    id: 3,
    timestamp: 'Yesterday, 09:15 PM',
    reading: 112,
    context: 'Bedtime',
    status: 'Normal',
    notes: 'Steady evening curve',
  },
  {
    id: 4,
    timestamp: 'Yesterday, 06:40 AM',
    reading: 68,
    context: 'Fasting',
    status: 'Low',
    notes: 'Mild morning dip before walk',
  },
]

const STATUS_BADGE_TONE: Record<SampleGlucoseRow['status'], BadgeTone> = {
  Normal: 'success',
  Elevated: 'warning',
  Low: 'danger',
}

const THEME_OPTIONS: SegmentedOption<ThemeMode>[] = [
  { label: 'Dark', value: 'dark', icon: <Moon className="h-3.5 w-3.5" /> },
  { label: 'Light', value: 'light', icon: <Sun className="h-3.5 w-3.5" /> },
  { label: 'System', value: 'system', icon: <Monitor className="h-3.5 w-3.5" /> },
]

const RANGE_OPTIONS: SegmentedOption<'7d' | '30d' | '3m'>[] = [
  { label: '7 days', value: '7d' },
  { label: '30 days', value: '30d' },
  { label: '3 months', value: '3m' },
]

export function DesignSystemPage() {
  const { mode, setMode, isDark } = useTheme()
  const { accessState } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [range, setRange] = useState<'7d' | '30d' | '3m'>('7d')
  const [tableState, setTableState] = useState<'ready' | 'loading' | 'empty'>('ready')
  const [sortKey, setSortKey] = useState<'reading' | 'timestamp'>('reading')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [targetDialogOpen, setTargetDialogOpen] = useState(false)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [buttonLoading, setButtonLoading] = useState(false)
  const [medAlerts, setMedAlerts] = useState(true)
  const [smartNudges, setSmartNudges] = useState(true)
  const [routeFilter, setRouteFilter] = useState<'all' | AuthAccessState>('all')

  const sortedRows = useMemo(() => {
    if (tableState === 'empty') return []
    const items = [...SAMPLE_READINGS]
    items.sort((a, b) => {
      const mul = sortDirection === 'asc' ? 1 : -1
      if (sortKey === 'reading') return (a.reading - b.reading) * mul
      return a.timestamp.localeCompare(b.timestamp) * mul
    })
    return items
  }, [tableState, sortKey, sortDirection])

  const filteredRoutes = useMemo(() => {
    if (routeFilter === 'all') return ROUTE_CATALOG
    return ROUTE_CATALOG.filter((route) => route.allowedStates.includes(routeFilter))
  }, [routeFilter])

  const columns: TableColumn<SampleGlucoseRow>[] = [
    {
      key: 'timestamp',
      header: 'Recorded Time',
      sortable: true,
      render: (row) => (
        <span className="font-medium text-[var(--dw-text-primary)]">{row.timestamp}</span>
      ),
    },
    {
      key: 'reading',
      header: 'Glucose',
      sortable: true,
      render: (row) => (
        <span className="dw-tabular font-bold text-[var(--dw-text-primary)]">
          {row.reading}{' '}
          <span className="text-xs font-medium text-[var(--dw-text-muted)]">mg/dL</span>
        </span>
      ),
    },
    {
      key: 'context',
      header: 'Meal Window',
      render: (row) => <span className="text-[var(--dw-text-secondary)]">{row.context}</span>,
    },
    {
      key: 'status',
      header: 'Clinical Status',
      render: (row) => (
        <Badge tone={STATUS_BADGE_TONE[row.status]} dot>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'notes',
      header: 'Patient Notes',
      render: (row) => <span className="text-xs text-[var(--dw-text-muted)]">{row.notes}</span>,
    },
  ]

  const navigateToRoute = (targetPath: string) => {
    navigate(targetPath)
  }

  return (
    <div className="dw-animate-pop-in space-y-8">
      {/* 1. Hero Branding & Layout Preview Switcher */}
      <Card variant="hero" padding="lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <DiaWellEmblem size={46} />
              <div className="space-y-0.5">
                <DiaWellWordmark size="lg" tone="light" />
                <p className="text-xs font-medium text-violet-100/80">
                  Eat Smart. Track Better. Live Well.
                </p>
              </div>
              <Badge tone="brand" className="ml-1 bg-white/15 border-white/25 text-white">
                Web Design System v1
              </Badge>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-violet-100/90">
              Desktop, tablet, and mobile design language adapted faithfully from DiaWell Android.
              Restrained obsidian and frost surfaces replace mobile-only floating cards with
              structured bento grids, data tables, collapsible sidebars, and semantic status tokens.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end shrink-0">
            <SegmentedControl
              options={THEME_OPTIONS}
              value={mode}
              onChange={setMode}
              size="sm"
              className="bg-black/25 border-white/20"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/15 border-white/25 text-white hover:bg-white/25"
                onClick={() => navigateToRoute(ROUTES.LOGIN)}
              >
                Patient Sign In
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/15 border-white/25 text-white hover:bg-white/25"
                onClick={() => navigateToRoute(ROUTES.ONBOARDING)}
              >
                Onboarding Tour
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/15 border-white/25 text-white hover:bg-white/25"
                onClick={() => navigateToRoute(ROUTES.SIGNUP)}
              >
                Create Account
              </Button>
              <Button
                variant="primary"
                size="sm"
                shimmer
                className="border-white/30"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() => navigateToRoute(ROUTES.HOME)}
              >
                Patient Workspace
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Semantic Palette & Typography */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            title="DiaWell Color Tokens (Dark Obsidian & Light Frost)"
            description={`Active theme: ${isDark ? 'Dark Obsidian (#0F0E17)' : 'Light Frost (#F8FAFC)'}. Mapped cleanly from Android Color.kt and Theme.kt.`}
            action={<Badge tone="brand">{isDark ? 'Dark Tokens' : 'Light Tokens'}</Badge>}
          />
          <CardBody className="grid gap-3 sm:grid-cols-2">
            {SEMANTIC_PALETTE_TOKENS.map((item) => {
              const activeHex = isDark ? item.darkHex : item.lightHex
              return (
                <div
                  key={item.token}
                  className="flex items-center gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/50 p-3"
                >
                  <div
                    aria-hidden="true"
                    style={{ backgroundColor: activeHex }}
                    className="h-10 w-10 shrink-0 rounded-xl border border-white/20 shadow-xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[var(--dw-text-primary)]">
                        {item.name}
                      </span>
                      <code className="font-[var(--font-mono)] text-[11px] text-[var(--dw-brand-primary)]">
                        {activeHex}
                      </code>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--dw-text-muted)]">
                      {item.usage}
                    </p>
                  </div>
                </div>
              )
            })}
          </CardBody>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader
            title="Typography & Clinical Numerals"
            description="Plus Jakarta Sans + Quicksand Display + JetBrains Mono with tabular numerals."
            action={
              <span className="text-[11px] font-semibold text-[var(--dw-text-muted)]">
                Web &harr; Type.kt
              </span>
            }
          />
          <CardBody className="space-y-3">
            {TYPOGRAPHY_SCALE.map((row) => (
              <div
                key={row.role}
                className="rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/45 p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--dw-brand-primary)]">
                    {row.role}
                  </span>
                  <span className="font-[var(--font-mono)] text-[10px] text-[var(--dw-text-muted)]">
                    {row.androidEquivalent}
                  </span>
                </div>
                <p className="dw-tabular text-sm font-semibold text-[var(--dw-text-primary)]">
                  {row.sample}
                </p>
                <p className="text-[11px] text-[var(--dw-text-secondary)]">{row.spec}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* 3. Interactive Buttons, Badges, Avatars, Dialogs & Toasts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Buttons, Icon Actions & Avatars"
            description="Signature gradient primary CTA with optional subtle shimmer alongside clean desktop action hierarchy."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setButtonLoading((prev) => !prev)}
              >
                {buttonLoading ? 'Stop Loading' : 'Simulate Loading'}
              </Button>
            }
          />
          <CardBody className="space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary" pill shimmer loading={buttonLoading}>
                Primary Shimmer
              </Button>
              <Button variant="primary" loading={buttonLoading}>
                Primary Standard
              </Button>
              <Button variant="secondary" loading={buttonLoading}>
                Secondary
              </Button>
              <Button variant="soft" loading={buttonLoading}>
                Soft Tint
              </Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                Delete
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--dw-border)] pt-4">
              <div className="flex items-center gap-2">
                <IconButton aria-label="Glass notification action" variant="glass">
                  <Bell className="h-4 w-4" />
                </IconButton>
                <IconButton aria-label="Secondary action" variant="secondary">
                  <SlidersHorizontal className="h-4 w-4" />
                </IconButton>
                <IconButton aria-label="Outline action" variant="outline" pill={false}>
                  <Moon className="h-4 w-4" />
                </IconButton>
                <IconButton aria-label="Danger action" variant="danger">
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>

              <div className="flex items-center gap-2.5">
                <Avatar name="Aarav Sharma" size="sm" status="online" />
                <Avatar name="Meera Nair" size="md" status="idle" />
                <Avatar name="Karthik Raj" size="lg" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--dw-border)] pt-4">
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="brand" dot>
                Glycemic Focus
              </Badge>
              <Badge tone="success" dot>
                Normal Range
              </Badge>
              <Badge tone="warning" dot>
                Med Due Soon
              </Badge>
              <Badge tone="info" icon={<Sparkles className="h-3 w-3" />}>
                JARVIS Ready
              </Badge>
              <Badge tone="danger" dot>
                High Glucose
              </Badge>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Dialogs & Toast Notifications"
            description="Accessible keyboard-escapable modals and queued imperative toast notifications."
          />
          <CardBody className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--dw-text-secondary)]">
                Modal Dialogs
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setTargetDialogOpen(true)}
                  leftIcon={<Activity className="h-3.5 w-3.5" />}
                >
                  Open Target Modal
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDialogOpen(true)}
                  leftIcon={<Shield className="h-3.5 w-3.5" />}
                >
                  Open Confirm Dialog
                </Button>
              </div>
            </div>

            <div className="space-y-2 border-t border-[var(--dw-border)] pt-4">
              <p className="text-xs font-semibold text-[var(--dw-text-secondary)]">
                Live Toast Feedback Triggers
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={() =>
                    toast.success('Glucose reading logged', '98 mg/dL (Fasting) synced to MySQL.')
                  }
                >
                  Success Toast
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    toast.info('Medication reminder', 'Metformin 500 mg scheduled after lunch.')
                  }
                >
                  Info Toast
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toast.warning('Post-meal glucose slightly elevated', 'Consider a 15-min walk.')
                  }
                >
                  Warning Toast
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    toast.error('Request failed', 'Unable to reach server. Please retry.')
                  }
                >
                  Error Toast
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 p-3.5 text-xs text-[var(--dw-text-secondary)]">
              <p className="font-semibold text-[var(--dw-text-primary)]">
                Responsive Layout Breakpoints
              </p>
              <ul className="mt-1.5 space-y-1">
                <li>Desktop: {SPACING_AND_RADII.breakpoints.desktop}</li>
                <li>Tablet: {SPACING_AND_RADII.breakpoints.tablet}</li>
                <li>Mobile: {SPACING_AND_RADII.breakpoints.mobile}</li>
              </ul>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* 4. Inputs, Selects, Switches & Segmented Controls */}
      <Card>
        <CardHeader
          title="Form Controls & Preferences"
          description="Accessible inputs with unit suffixes, password toggles, error validation, selects, textareas, and preference switches."
          action={
            <SegmentedControl options={RANGE_OPTIONS} value={range} onChange={setRange} size="sm" />
          }
        />
        <CardBody className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Input
            label="Fasting Blood Glucose"
            type="number"
            defaultValue="104"
            unit="mg/dL"
            hint="Recommended fasting goal: 80–110 mg/dL"
            leftIcon={<Droplets className="h-4 w-4" />}
          />
          <Input
            label="Account Email"
            type="email"
            defaultValue="patient@diawell.org"
            leftIcon={<Mail className="h-4 w-4" />}
            error="Example validation state: email domain check"
          />
          <Input
            label="Password"
            type="password"
            defaultValue="DiaWellSecure99"
            passwordToggle
            leftIcon={<Lock className="h-4 w-4" />}
          />
          <Select
            label="Diabetes Classification"
            defaultValue="type2"
            options={[
              { label: 'Type 2 Diabetes', value: 'type2' },
              { label: 'Type 1 Diabetes', value: 'type1' },
              { label: 'Prediabetes', value: 'prediabetes' },
              { label: 'Gestational Diabetes', value: 'gestational' },
            ]}
          />
          <Textarea
            label="Clinical Meal / Symptom Notes"
            rows={2}
            placeholder="Describe meal portion or post-workout feeling..."
          />
          <div className="space-y-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/50 p-4">
            <Switch
              checked={medAlerts}
              onChange={setMedAlerts}
              label="Medication Alarms"
              description="Notify 15 mins prior to scheduled dose"
            />
            <Switch
              checked={smartNudges}
              onChange={setSmartNudges}
              label="Smart Glycemic Nudges"
              description="Adaptive AI reminders when logs lapse"
            />
          </div>
        </CardBody>
      </Card>

      {/* 5. Metrics Bento Cards, Skeletons & Sortable Clinical DataTable */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--dw-text-primary)]">
              Adapted Clinical Metric Cards, Skeletons &amp; Data Table
            </h2>
            <p className="text-xs text-[var(--dw-text-secondary)]">
              Toggle table states to inspect live skeleton shimmer, sorted data rows, and empty state.
            </p>
          </div>

          <SegmentedControl
            options={[
              { label: 'Ready Data', value: 'ready' },
              { label: 'Skeleton Loading', value: 'loading' },
              { label: 'Empty State', value: 'empty' },
            ]}
            value={tableState}
            onChange={setTableState}
            size="sm"
          />
        </div>

        {tableState === 'loading' ? (
          <SkeletonStatGrid count={4} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Latest Glucose"
              value="98 mg/dL"
              subtitle="Logged Today, 07:30 AM"
              statusText="In Range"
              statusTone="success"
              accentTone="brand"
              icon={<Droplets className="h-5 w-5" />}
              actionLabel="History"
              onActionClick={() => navigateToRoute(ROUTES.GLUCOSE_HISTORY)}
            />
            <StatCard
              title="Today's Nutrition"
              value="1,420 kcal"
              subtitle="Low-GI balanced macro intake"
              statusText="On Track"
              statusTone="success"
              accentTone="success"
              icon={<Utensils className="h-5 w-5" />}
              actionLabel="Diet Plan"
              onActionClick={() => navigateToRoute(ROUTES.DIET)}
            />
            <StatCard
              title="Medications"
              value="2 / 3 Taken"
              subtitle="Next: Metformin 500mg at 08:30 PM"
              statusText="1 Pending"
              statusTone="warning"
              accentTone="warning"
              icon={<Pill className="h-5 w-5" />}
              actionLabel="Medications"
              onActionClick={() => navigateToRoute(ROUTES.MEDS)}
            />
            <StatCard
              title="Weekly Report"
              value="6 / 7 Days"
              subtitle="91% adherence consistency score"
              statusText="Strong"
              statusTone="info"
              accentTone="info"
              icon={<BarChart3 className="h-5 w-5" />}
              actionLabel="Reports"
              onActionClick={() => navigateToRoute(ROUTES.REPORTS)}
            />
          </div>
        )}

        <DataTable
          columns={columns}
          data={sortedRows}
          getRowKey={(row) => row.id}
          loading={tableState === 'loading'}
          loadingRows={4}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSortChange={(nextKey) => {
            if (nextKey === sortKey) {
              setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
            } else {
              setSortKey(nextKey as 'reading' | 'timestamp')
              setSortDirection('desc')
            }
          }}
          emptyTitle="No glucose readings recorded for this window"
          emptyDescription="Log a fasting or post-meal reading to begin building glycemic trend insights."
          emptyAction={
            <Button size="sm" onClick={() => setTableState('ready')}>
              Restore Sample Rows
            </Button>
          }
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dw-text-muted)]">
              <span>Showing {sortedRows.length} glucose readings ({range} filter preview)</span>
              <span className="inline-flex items-center gap-1 text-[var(--dw-success-text)] font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Desktop multi-column &amp; mobile horizontal scroll safe
              </span>
            </div>
          }
        />
      </div>

      {/* 6. Complete Role-Based Route Architecture Map */}
      <Card>
        <CardHeader
          title="Role-Based Routing & Screen Map"
          description={`Current Guard State: "${accessState}". Mapped directly from Android MainActivity.kt screens and PHP endpoints.`}
          action={
            <SegmentedControl
              options={[
                { label: 'All', value: 'all' },
                { label: 'Guest', value: 'guest' },
                { label: 'Onboarding', value: 'onboarding_profile' },
                { label: 'Locked', value: 'locked' },
                { label: 'Patient', value: 'authenticated' },
              ]}
              value={routeFilter}
              onChange={setRouteFilter}
              size="sm"
            />
          }
        />
        <CardBody className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredRoutes.map((route) => {
            const Icon = route.icon
            const targetPath = route.path
              .replace(':readingId', '1')
              .replace(':foodId', '101')
              .replace(':medId', '1')

            return (
              <button
                key={route.path}
                type="button"
                onClick={() => navigateToRoute(targetPath)}
                className="flex items-start gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 p-3.5 text-left transition-all duration-150 hover:border-[var(--dw-brand-primary)] hover:bg-[var(--dw-surface-elevated)] cursor-pointer"
              >
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] text-[var(--dw-brand-primary)]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-[var(--dw-text-primary)]">
                      {route.title}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--dw-text-muted)]" />
                  </div>
                  <p className="truncate font-[var(--font-mono)] text-[11px] text-[var(--dw-brand-primary)]">
                    {route.path}
                  </p>
                  <p className="truncate text-[11px] text-[var(--dw-text-muted)]">
                    {route.androidScreen}
                  </p>
                </div>
              </button>
            )
          })}
        </CardBody>
      </Card>

      {/* Live Preview Dialogs */}
      <Dialog
        open={targetDialogOpen}
        onClose={() => setTargetDialogOpen(false)}
        title="Edit Target Glucose"
        description="Personalize your fasting and post-meal blood sugar targets."
        icon={<Droplets className="h-5 w-5" />}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTargetDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              shimmer
              onClick={() => {
                setTargetDialogOpen(false)
                toast.success('Target range previewed', '100 mg/dL fasting / 140 mg/dL post-meal.')
              }}
            >
              Save Targets
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Fasting Target" type="number" defaultValue="100" unit="mg/dL" />
          <Input label="Post-Meal Target" type="number" defaultValue="140" unit="mg/dL" />
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onConfirm={() => {
          setConfirmDialogOpen(false)
          toast.warning('Confirmation accepted', 'ConfirmDialog pattern verified cleanly.')
        }}
        title="Confirm Clinical Action"
        description="This reusable confirmation modal handles destructive account actions and session sign-outs with keyboard Escape support."
        confirmLabel="Confirm Action"
        cancelLabel="Cancel"
        tone="danger"
      />
    </div>
  )
}

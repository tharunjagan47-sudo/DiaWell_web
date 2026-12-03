import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bike,
  Bot,
  CheckCircle2,
  Circle,
  Droplets,
  Edit3,
  Flame,
  Footprints,
  Pill,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Utensils,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { GlucoseTrendChart } from '@/components/charts/GlucoseTrendChart'
import { Avatar } from '@/components/ui/Avatar'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton, SkeletonStatGrid } from '@/components/ui/Skeleton'
import { DataTable, type TableColumn } from '@/components/ui/Table'
import type { GlucoseReadingItem } from '@/data/models/glucose'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import {
  MetricZoomDialog,
  StreakDetailsDialog,
  TargetEditDialog,
  type MetricZoomItem,
} from '@/pages/dashboard/DashboardDialogs'
import { ROUTES } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'
import { useActivityViewModel } from '@/viewmodels/useActivityViewModel'
import { useGlucoseViewModel } from '@/viewmodels/useGlucoseViewModel'
import { useHomeViewModel } from '@/viewmodels/useHomeViewModel'
import { useMedsViewModel } from '@/viewmodels/useMedsViewModel'
import { useProfileViewModel } from '@/viewmodels/useProfileViewModel'

function resolveBadgeTone(statusText?: string | null): BadgeTone {
  const lower = (statusText ?? '').toLowerCase()
  if (
    lower.includes('target') ||
    lower.includes('taken') ||
    lower.includes('great') ||
    lower.includes('on track') ||
    lower.includes('normal')
  ) {
    return 'success'
  }
  if (lower.includes('attention') || lower.includes('upcoming') || lower.includes('snoozed')) {
    return 'warning'
  }
  if (lower.includes('missed') || lower.includes('skipped') || lower.includes('high')) {
    return 'danger'
  }
  if (lower.includes('keep logging') || lower.includes('c:')) {
    return 'info'
  }
  return 'neutral'
}

export function PatientDashboardPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { session } = useAuth()

  const { uiState: homeState, loadDashboard } = useHomeViewModel()
  const { historyState: glucoseState } = useGlucoseViewModel()
  const { listState: medsState, updateMedicationStatus } = useMedsViewModel()
  const { historyState: activityState } = useActivityViewModel()
  const { uiState: profileActionState, updateProfile } = useProfileViewModel({ autoLoad: false })

  const [streakDialogOpen, setStreakDialogOpen] = useState(false)
  const [targetDialogOpen, setTargetDialogOpen] = useState(false)
  const [zoomedMetric, setZoomedMetric] = useState<MetricZoomItem | null>(null)
  const [updatingMedId, setUpdatingMedId] = useState<number | null>(null)

  const data = homeState.dashboardData
  const displayName = data?.profile?.name || session?.fullName || 'Patient'
  const recentReadings = useMemo(
    () => (glucoseState.historyData?.readings ?? []).slice(0, 6),
    [glucoseState.historyData?.readings],
  )
  const todayMeds = useMemo(
    () => (medsState.data?.medications ?? []).slice(0, 5),
    [medsState.data?.medications],
  )
  const recentWorkouts = useMemo(
    () => activityState.historyRecords.slice(0, 4),
    [activityState.historyRecords],
  )

  const glucoseColumns: TableColumn<GlucoseReadingItem>[] = [
    {
      key: 'date',
      header: 'Date & Time',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-[var(--dw-text-primary)]">{row.date}</p>
          <p className="text-[11px] text-[var(--dw-text-muted)]">{row.time}</p>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Reading',
      render: (row) => (
        <span className="dw-tabular text-sm font-bold text-[var(--dw-text-primary)]">
          {row.value} <span className="text-[11px] font-medium text-[var(--dw-text-muted)]">mg/dL</span>
        </span>
      ),
    },
    {
      key: 'reading_type',
      header: 'Window',
      render: (row) => <Badge tone="brand">{row.reading_type}</Badge>,
    },
    {
      key: 'notes',
      header: 'Notes',
      render: (row) => (
        <span className="line-clamp-1 text-xs text-[var(--dw-text-secondary)]">
          {row.notes?.trim() || '—'}
        </span>
      ),
    },
  ]

  const handleSaveTargets = async (fasting: number, postmeal: number) => {
    const ok = await updateProfile({
      full_name: displayName,
      email: session?.email ?? '',
      diabetes_type: data?.profile?.diabetes_type ?? session?.diabetesType ?? 'Type 2',
      target_fasting_glucose: fasting,
      target_postmeal_glucose: postmeal,
    })

    if (!ok) {
      toast.error('Failed to update targets', profileActionState.errorMessage ?? 'Please try again.')
      return
    }

    setTargetDialogOpen(false)
    toast.success('Glucose targets updated', `Fasting ${fasting} mg/dL · Post-Meal ${postmeal} mg/dL`)
    void loadDashboard(true)
  }

  const handleMarkMedTaken = async (medId: number, medName: string) => {
    setUpdatingMedId(medId)
    const ok = await updateMedicationStatus(medId, 'Taken', { medicationName: medName })
    setUpdatingMedId(null)
    if (ok) {
      toast.success('Medication logged', `${medName} marked as Taken.`)
    } else {
      toast.error('Update failed', 'Could not update medication status.')
    }
  }

  if (homeState.isLoading && !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full rounded-[20px]" />
        <SkeletonStatGrid count={4} />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-[18px] lg:col-span-8" />
          <Skeleton className="h-72 rounded-[18px] lg:col-span-4" />
        </div>
      </div>
    )
  }

  const gMetric = data?.metrics?.glucose
  const nMetric = data?.metrics?.nutrition
  const mMetric = data?.metrics?.medication
  const wMetric = data?.metrics?.weekly_progress

  return (
    <div className="dw-animate-pop-in space-y-6">
      {homeState.errorMessage && (
        <AuthAlert
          tone="error"
          title="Unable to load latest dashboard metrics"
          message={homeState.errorMessage}
          onDismiss={() => void loadDashboard(true)}
        />
      )}

      {/* 1. Hero Patient Header */}
      <Card variant="hero" padding="lg">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Avatar
                name={displayName}
                src={data?.profile?.photo_url ?? session?.profilePhotoUrl}
                size="md"
                status="online"
              />
              <div>
                <p className="text-xs font-medium text-violet-100/80">
                  {data?.wellness_subtitle || 'Daily Wellness Overview'}
                </p>
                <h2 className="font-[var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl">
                  {data?.greeting || `Welcome, ${displayName}`}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand" className="bg-white/15 border-white/25 text-white">
                {data?.profile?.diabetes_type || session?.diabetesType || 'Patient'}
              </Badge>

              <button
                type="button"
                onClick={() => setStreakDialogOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer transition-colors"
              >
                <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>{data?.streak_badge || `${data?.streak_days ?? 0} Day Streak`}</span>
              </button>

              <button
                type="button"
                onClick={() => setTargetDialogOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer transition-colors"
              >
                <Target className="h-3.5 w-3.5 text-[#6EE7B7]" />
                <span>
                  {data?.target_badge ||
                    `Target: ${data?.target_fasting_glucose ?? 100} mg/dL`}
                </span>
                <Edit3 className="h-3 w-3 opacity-80" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              className="bg-white/15 border-white/25 text-white hover:bg-white/25"
              leftIcon={
                <RefreshCw
                  className={cn('h-3.5 w-3.5', homeState.isRefreshing && 'animate-spin')}
                />
              }
              onClick={() => void loadDashboard(true)}
            >
              Refresh
            </Button>
            <Link to={ROUTES.GLUCOSE_LOG}>
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/15 border-white/25 text-white hover:bg-white/25"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Log Glucose
              </Button>
            </Link>
            <Link to={ROUTES.ASSISTANT}>
              <Button
                variant="primary"
                size="sm"
                shimmer
                className="border-white/30"
                leftIcon={<Bot className="h-3.5 w-3.5" />}
              >
                Ask DIVA AI
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* 2. 4-Up Clinical KPI Bento Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={gMetric?.title || 'Glucose'}
          value={gMetric?.value || '-- mg/dL'}
          subtitle={gMetric?.subtitle || 'No readings logged yet'}
          statusText={gMetric?.status_text || 'No Readings'}
          statusTone={resolveBadgeTone(gMetric?.status_text)}
          accentTone="brand"
          icon={<Droplets className="h-5 w-5" />}
          actionLabel="Inspect"
          onActionClick={() =>
            setZoomedMetric({
              title: gMetric?.title || 'Glucose',
              value: gMetric?.value || '-- mg/dL',
              subtitle: gMetric?.subtitle || 'Latest blood sugar reading',
              statusText: gMetric?.status_text || 'No Readings',
              statusTone: resolveBadgeTone(gMetric?.status_text),
              icon: <Droplets className="h-5 w-5" />,
              primaryLabel: 'Fasting Target',
              primaryValue: `${data?.target_fasting_glucose ?? 100} mg/dL`,
              secondaryLabel: 'Post-Meal Target',
              secondaryValue: `${data?.target_postmeal_glucose ?? 140} mg/dL`,
              actionLabel: 'Log Glucose',
              onAction: () => {
                setZoomedMetric(null)
                navigate(ROUTES.GLUCOSE_LOG)
              },
              secondaryActionLabel: 'Open History',
              onSecondaryAction: () => {
                setZoomedMetric(null)
                navigate(ROUTES.GLUCOSE_HISTORY)
              },
            })
          }
        />

        <StatCard
          title={nMetric?.title || 'Nutrition'}
          value={nMetric?.value || '0 kcal'}
          subtitle={nMetric?.subtitle || '0 meals logged today'}
          statusText={nMetric?.status_text || 'No meals logged'}
          statusTone={resolveBadgeTone(nMetric?.status_text)}
          accentTone="success"
          icon={<Utensils className="h-5 w-5" />}
          actionLabel="Explore"
          onActionClick={() =>
            setZoomedMetric({
              title: nMetric?.title || 'Nutrition',
              value: nMetric?.value || '0 kcal',
              subtitle: nMetric?.subtitle || '0 meals logged today',
              statusText: nMetric?.status_text || 'No meals logged',
              statusTone: resolveBadgeTone(nMetric?.status_text),
              icon: <Utensils className="h-5 w-5" />,
              primaryLabel: 'Daily Meals',
              primaryValue: nMetric?.subtitle || '0 meals logged today',
              secondaryLabel: 'Macro Breakdown',
              secondaryValue: nMetric?.status_text || 'No meals logged',
              actionLabel: 'Open Diet Plan',
              onAction: () => {
                setZoomedMetric(null)
                navigate(ROUTES.DIET)
              },
              secondaryActionLabel: 'Food Log',
              onSecondaryAction: () => {
                setZoomedMetric(null)
                navigate(ROUTES.DIET_LOG)
              },
            })
          }
        />

        <StatCard
          title={mMetric?.title || 'Medication'}
          value={mMetric?.value || '0 Active'}
          subtitle={mMetric?.subtitle || 'No medications scheduled'}
          statusText={mMetric?.status_text || 'No Reminders'}
          statusTone={resolveBadgeTone(mMetric?.status_text)}
          accentTone="warning"
          icon={<Pill className="h-5 w-5" />}
          actionLabel="Schedule"
          onActionClick={() =>
            setZoomedMetric({
              title: mMetric?.title || 'Medication',
              value: mMetric?.value || '0 Active Medications',
              subtitle: mMetric?.subtitle || 'No medications scheduled',
              statusText: mMetric?.status_text || 'No Reminders',
              statusTone: resolveBadgeTone(mMetric?.status_text),
              icon: <Pill className="h-5 w-5" />,
              primaryLabel: 'Dose Schedule',
              primaryValue: mMetric?.subtitle || 'No medications scheduled',
              secondaryLabel: 'Status',
              secondaryValue: mMetric?.status_text || 'No Reminders',
              actionLabel: 'Manage Medications',
              onAction: () => {
                setZoomedMetric(null)
                navigate(ROUTES.MEDS)
              },
            })
          }
        />

        <StatCard
          title={wMetric?.title || 'Weekly Report'}
          value={wMetric?.value || '0/7 Days'}
          subtitle={wMetric?.subtitle || 'No logs this week'}
          statusText={wMetric?.status_text || 'Start logging'}
          statusTone={resolveBadgeTone(wMetric?.status_text)}
          accentTone="info"
          icon={<BarChart3 className="h-5 w-5" />}
          actionLabel="Reports"
          onActionClick={() =>
            setZoomedMetric({
              title: wMetric?.title || 'Weekly Report',
              value: wMetric?.value || '0/7 Days',
              subtitle: wMetric?.subtitle || 'No logs this week',
              statusText: wMetric?.status_text || 'Start logging',
              statusTone: resolveBadgeTone(wMetric?.status_text),
              icon: <BarChart3 className="h-5 w-5" />,
              primaryLabel: 'Weekly Coverage',
              primaryValue: wMetric?.subtitle || 'No logs this week',
              secondaryLabel: 'Consistency',
              secondaryValue: wMetric?.status_text || 'Start logging',
              actionLabel: 'Open Weekly Report',
              onAction: () => {
                setZoomedMetric(null)
                navigate(ROUTES.REPORTS)
              },
              secondaryActionLabel: 'Export Records',
              onSecondaryAction: () => {
                setZoomedMetric(null)
                navigate(ROUTES.EXPORT_RECORDS)
              },
            })
          }
        />
      </div>

      {/* 3. Glucose Trend Chart + DIVA Tip & Today's Routine */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader
            title="7-Day Glucose Trend"
            description={
              glucoseState.historyData?.stats?.count
                ? `Avg ${glucoseState.historyData.stats.average} · Low ${glucoseState.historyData.stats.lowest} · High ${glucoseState.historyData.stats.highest}`
                : 'Live glycemic telemetry from your recorded readings'
            }
            action={
              <Link to={ROUTES.GLUCOSE_HISTORY}>
                <Button variant="soft" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Full History
                </Button>
              </Link>
            }
          />
          <CardBody>
            {glucoseState.isLoading && !glucoseState.historyData ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <GlucoseTrendChart
                points={glucoseState.historyData?.chart_data ?? []}
                targetFasting={data?.target_fasting_glucose}
                targetPostmeal={data?.target_postmeal_glucose}
                onLogGlucose={() => navigate(ROUTES.GLUCOSE_LOG)}
              />
            )}
          </CardBody>
        </Card>

        <div className="space-y-6 lg:col-span-4">
          {/* DIVA AI Tip */}
          <Card>
            <CardHeader
              title={data?.ai_tip?.title || 'DIVA Tip of the Day'}
              action={<Sparkles className="h-4 w-4 text-[var(--dw-brand-primary)]" />}
            />
            <CardBody className="space-y-3">
              <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
                {data?.ai_tip?.tip ||
                  'Log a blood glucose reading or meal to receive personalized guidance from DIVA.'}
              </p>
              <Link to={ROUTES.ASSISTANT} className="inline-block">
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Chat with DIVA
                </Button>
              </Link>
            </CardBody>
          </Card>

          {/* Today's Routine Check-In */}
          <Card>
            <CardHeader
              title="Today's Routine"
              description="Tap any milestone to log or review"
            />
            <CardBody className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {(data?.routine ?? []).map((item) => {
                const targetRoute = item.label.toLowerCase().includes('glucose')
                  ? ROUTES.GLUCOSE_LOG
                  : item.label.toLowerCase().includes('med')
                    ? ROUTES.MEDS
                    : ROUTES.DIET

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => navigate(targetRoute)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-colors cursor-pointer',
                      item.is_done
                        ? 'border-[var(--dw-success-border)] bg-[var(--dw-success-bg)]/60 text-[var(--dw-success-text)]'
                        : 'border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/50 text-[var(--dw-text-secondary)] hover:border-[var(--dw-brand-primary)]',
                    )}
                  >
                    {item.is_done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 opacity-60" />
                    )}
                    <span className="text-[11px] font-semibold leading-tight">{item.label}</span>
                  </button>
                )
              })}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* 4. Activity Quick-Access Strip */}
      <Card>
        <CardHeader
          title="Activity & Fitness"
          description={
            activityState.summary.total_workouts > 0
              ? `${activityState.summary.total_workouts} workouts · ${activityState.summary.total_distance_km} km · ${activityState.summary.total_calories_kcal} kcal burned`
              : 'Track walking, running, or cycling to see glucose impact'
          }
          action={
            <Link to={ROUTES.ACTIVITY_HISTORY}>
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                History
              </Button>
            </Link>
          }
        />
        <CardBody className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Walking', to: ROUTES.ACTIVITY_WALKING, icon: Footprints },
            { label: 'Running', to: ROUTES.ACTIVITY_RUNNING, icon: Activity },
            { label: 'Cycling', to: ROUTES.ACTIVITY_CYCLING, icon: Bike },
            { label: 'All Workouts', to: ROUTES.ACTIVITY, icon: Flame },
          ].map((shortcut) => {
            const Icon = shortcut.icon
            return (
              <Link
                key={shortcut.label}
                to={shortcut.to}
                className="flex items-center justify-between rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 px-4 py-3 text-sm font-semibold text-[var(--dw-text-primary)] hover:border-[var(--dw-brand-primary)] hover:bg-[var(--dw-surface-elevated)] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[var(--dw-brand-primary)]" />
                  <span>{shortcut.label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--dw-text-muted)]" />
              </Link>
            )
          })}
        </CardBody>
      </Card>

      {/* 5. Recent Glucose Readings Table + Today's Medications & Recent Workouts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--dw-text-primary)]">
              Recent Glucose Readings
            </h3>
            <Link
              to={ROUTES.GLUCOSE_LOG}
              className="text-xs font-semibold text-[var(--dw-brand-primary)] hover:underline"
            >
              + Log Reading
            </Link>
          </div>
          <DataTable
            columns={glucoseColumns}
            data={recentReadings}
            getRowKey={(row) => row.id}
            loading={glucoseState.isLoading && !glucoseState.historyData}
            loadingRows={4}
            onRowClick={(row) => navigate(`/app/glucose/reading/${row.id}`)}
            emptyTitle="No glucose readings recorded"
            emptyDescription="Record your fasting or post-meal glucose reading to track trends."
            emptyAction={
              <Button size="sm" pill shimmer onClick={() => navigate(ROUTES.GLUCOSE_LOG)}>
                Log First Reading
              </Button>
            }
          />
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Today's Medications */}
          <Card>
            <CardHeader
              title="Today's Medications"
              description={
                medsState.data?.stats
                  ? `${medsState.data.stats.taken}/${medsState.data.stats.total} taken (${medsState.data.stats.adherence_percent}% adherence)`
                  : 'Scheduled reminders for today'
              }
              action={
                <Link to={ROUTES.MEDS}>
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              }
            />
            <CardBody>
              {medsState.isLoading && !medsState.data ? (
                <Skeleton className="h-28 w-full" />
              ) : todayMeds.length === 0 ? (
                <EmptyState
                  icon={<Pill className="h-5 w-5" />}
                  title="No medications scheduled"
                  description="Add your prescribed medication reminders to track daily adherence."
                  action={
                    <Button size="sm" variant="soft" onClick={() => navigate(ROUTES.MEDS_SEARCH)}>
                      Add Medication
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-2.5">
                  {todayMeds.map((med) => {
                    const isTaken = med.status.toLowerCase() === 'taken'
                    return (
                      <div
                        key={med.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[var(--dw-text-primary)]">
                            {med.name}
                          </p>
                          <p className="truncate text-[11px] text-[var(--dw-text-muted)]">
                            {med.dose} · {med.reminder_time}
                          </p>
                        </div>

                        {isTaken ? (
                          <Badge tone="success" dot>
                            Taken
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            variant="soft"
                            loading={updatingMedId === med.id}
                            onClick={() => void handleMarkMedTaken(med.id, med.name)}
                          >
                            Take
                          </Button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Recent Activity Records */}
          <Card>
            <CardHeader
              title="Recent Workouts"
              action={
                <Link to={ROUTES.ACTIVITY_HISTORY}>
                  <Button variant="ghost" size="sm">
                    All Logs
                  </Button>
                </Link>
              }
            />
            <CardBody>
              {recentWorkouts.length === 0 ? (
                <p className="text-xs text-[var(--dw-text-muted)]">
                  No workouts logged yet. Start a walking, running, or cycling session above.
                </p>
              ) : (
                <div className="space-y-2">
                  {recentWorkouts.map((workout) => (
                    <div
                      key={workout.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--dw-border)] px-3.5 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[var(--dw-text-primary)]">{workout.type}</p>
                        <p className="text-[11px] text-[var(--dw-text-muted)]">{workout.date}</p>
                      </div>
                      <span className="dw-tabular font-semibold text-[var(--dw-text-secondary)]">
                        {workout.durationMins} min · {workout.caloriesKcal} kcal
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Interactive Modals */}
      <StreakDetailsDialog
        open={streakDialogOpen}
        onClose={() => setStreakDialogOpen(false)}
        streakDays={data?.streak_days ?? 0}
        streakBadge={data?.streak_badge ?? ''}
        onLogGlucose={() => {
          setStreakDialogOpen(false)
          navigate(ROUTES.GLUCOSE_LOG)
        }}
        onTrackFood={() => {
          setStreakDialogOpen(false)
          navigate(ROUTES.DIET)
        }}
      />

      <TargetEditDialog
        open={targetDialogOpen}
        onClose={() => setTargetDialogOpen(false)}
        initialFasting={data?.target_fasting_glucose ?? 100}
        initialPostmeal={data?.target_postmeal_glucose ?? 140}
        saving={profileActionState.isSaving}
        onSave={handleSaveTargets}
      />

      <MetricZoomDialog metric={zoomedMetric} onClose={() => setZoomedMetric(null)} />
    </div>
  )
}

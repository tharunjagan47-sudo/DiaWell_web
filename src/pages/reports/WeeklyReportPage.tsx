import { Activity, BarChart3, Droplets, FileDown, Pill, Utensils } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useReportsViewModel } from '@/viewmodels/useReportsViewModel'

export function WeeklyReportPage() {
  const { uiState, loadWeeklyReport } = useReportsViewModel()
  const report = uiState.reportData

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Weekly Health Report
          </h2>
          <p className="text-xs text-[var(--dw-text-secondary)]">
            {report?.week_label || 'Combined 7-day glucose, nutrition, medication, and activity summary.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadWeeklyReport(undefined, true)}
          >
            Refresh
          </Button>
          <Link to={ROUTES.EXPORT_RECORDS}>
            <Button variant="primary" size="sm" pill shimmer leftIcon={<FileDown className="h-3.5 w-3.5" />}>
              Export Medical Report
            </Button>
          </Link>
        </div>
      </div>

      {uiState.errorMessage && <AuthAlert tone="error" message={uiState.errorMessage} />}

      {uiState.isLoading && !report ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Average Glucose"
              value={report?.glucose.average || '--'}
              subtitle={`${report?.glucose.time_in_range_percent ?? 0}% in target range`}
              statusText={report?.glucose.summary_tag || 'No data'}
              accentTone="brand"
              icon={<Droplets className="h-5 w-5" />}
            />
            <StatCard
              title="Nutrition"
              value={report?.nutrition.daily_average_calories || '0 kcal/day'}
              subtitle={`${report?.nutrition.total_meals_logged ?? 0} meals logged`}
              accentTone="success"
              icon={<Utensils className="h-5 w-5" />}
            />
            <StatCard
              title="Medication Adherence"
              value={`${report?.medication.adherence_percent ?? 0}%`}
              subtitle={report?.medication.status_label || 'No schedule'}
              accentTone="warning"
              icon={<Pill className="h-5 w-5" />}
            />
            <StatCard
              title="Active Minutes"
              value={`${report?.activity.total_active_mins ?? 0} min`}
              subtitle={`${report?.activity.workout_count ?? 0} workouts`}
              accentTone="info"
              icon={<Activity className="h-5 w-5" />}
            />
          </div>

          <Card>
            <CardHeader
              title="7-Day Daily Average Glucose"
              action={<BarChart3 className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
            />
            <CardBody className="grid grid-cols-7 gap-2 items-end pt-4">
              {(report?.chart_data ?? []).map((pt) => {
                const heightPct = Math.min(100, Math.max(8, Math.round((pt.average_glucose / 220) * 100)))
                return (
                  <div key={pt.date} className="flex flex-col items-center gap-2">
                    <span className="dw-tabular text-[11px] font-semibold text-[var(--dw-text-secondary)]">
                      {pt.average_glucose > 0 ? Math.round(pt.average_glucose) : '—'}
                    </span>
                    <div className="flex h-32 w-full max-w-[36px] items-end rounded-lg bg-[var(--dw-bg-secondary)] p-1">
                      <div
                        className="w-full rounded-md dw-brand-gradient transition-all duration-300"
                        style={{ height: `${pt.average_glucose > 0 ? heightPct : 4}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[var(--dw-text-muted)]">
                      {pt.day}
                    </span>
                  </div>
                )
              })}
            </CardBody>
          </Card>
        </>
      )}
    </div>
  )
}

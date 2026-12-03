import { ArrowRight, Droplets, Plus, TrendingDown, TrendingUp } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { GlucoseTrendChart } from '@/components/charts/GlucoseTrendChart'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { SegmentedControl, type SegmentedOption } from '@/components/ui/Input'
import { Skeleton, SkeletonStatGrid } from '@/components/ui/Skeleton'
import { DataTable, type TableColumn } from '@/components/ui/Table'
import type { GlucoseReadingItem } from '@/data/models/glucose'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useGlucoseViewModel } from '@/viewmodels/useGlucoseViewModel'

const RANGE_OPTIONS: SegmentedOption<string>[] = [
  { label: '7 days', value: '7 days' },
  { label: '30 days', value: '30 days' },
  { label: '90 days', value: '90 days' },
]

export function GlucoseHistoryPage() {
  const navigate = useNavigate()
  const { historyState, loadHistory } = useGlucoseViewModel()
  const history = historyState.historyData

  const columns: TableColumn<GlucoseReadingItem>[] = [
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
      header: 'Glucose',
      render: (row) => (
        <span className="dw-tabular text-sm font-bold text-[var(--dw-text-primary)]">
          {row.value}{' '}
          <span className="text-[11px] font-medium text-[var(--dw-text-muted)]">mg/dL</span>
        </span>
      ),
    },
    {
      key: 'reading_type',
      header: 'Meal Window',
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
    {
      key: 'action',
      header: '',
      align: 'right',
      render: () => <ArrowRight className="ml-auto h-4 w-4 text-[var(--dw-text-muted)]" />,
    },
  ]

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Glucose History &amp; Trends
          </h2>
          <p className="text-xs text-[var(--dw-text-secondary)]">
            {history?.date_range_label || 'Review your logged blood glucose readings and trends.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            options={RANGE_OPTIONS}
            value={historyState.selectedRange}
            onChange={(val) => void loadHistory(val)}
            size="sm"
          />
          <Link to={ROUTES.GLUCOSE_LOG}>
            <Button variant="primary" size="sm" pill shimmer leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Log Glucose
            </Button>
          </Link>
        </div>
      </div>

      {historyState.errorMessage && (
        <AuthAlert
          tone="error"
          message={historyState.errorMessage}
          onDismiss={() => void loadHistory(historyState.selectedRange)}
        />
      )}

      {historyState.isLoading && !history ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Average Glucose"
            value={history?.stats.average || '--'}
            subtitle={historyState.selectedRange}
            accentTone="brand"
            icon={<Droplets className="h-5 w-5" />}
          />
          <StatCard
            title="Lowest Reading"
            value={history?.stats.lowest || '--'}
            subtitle="Minimum in period"
            accentTone="info"
            icon={<TrendingDown className="h-5 w-5" />}
          />
          <StatCard
            title="Highest Reading"
            value={history?.stats.highest || '--'}
            subtitle="Peak in period"
            accentTone="warning"
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <StatCard
            title="Total Readings"
            value={history?.stats.readings_count || '0'}
            subtitle={history?.date_range_label || 'Logged'}
            accentTone="success"
            icon={<Droplets className="h-5 w-5" />}
          />
        </div>
      )}

      <Card>
        <CardHeader
          title="Glycemic Trend Curve"
          description="Hover any data point to inspect the reading value and meal window."
        />
        <CardBody>
          {historyState.isLoading && !history ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <GlucoseTrendChart
              points={history?.chart_data ?? []}
              onLogGlucose={() => navigate(ROUTES.GLUCOSE_LOG)}
            />
          )}
        </CardBody>
      </Card>

      <DataTable
        columns={columns}
        data={history?.readings ?? []}
        getRowKey={(row) => row.id}
        loading={historyState.isLoading && !history}
        loadingRows={5}
        onRowClick={(row) => navigate(`/app/glucose/reading/${row.id}`)}
        emptyTitle="No readings found for this period"
        emptyDescription="Log a blood glucose reading or select a wider date range."
        emptyAction={
          <Button size="sm" pill shimmer onClick={() => navigate(ROUTES.GLUCOSE_LOG)}>
            Log Glucose Reading
          </Button>
        }
      />
    </div>
  )
}

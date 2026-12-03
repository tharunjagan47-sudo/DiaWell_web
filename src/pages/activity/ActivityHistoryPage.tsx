import { Activity, ArrowLeft, Flame } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { StatCard } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { DataTable, type TableColumn } from '@/components/ui/Table'
import type { ActivityHistoryItem } from '@/data/models/activity'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useActivityViewModel } from '@/viewmodels/useActivityViewModel'

const FILTER_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: 'Walking', value: 'Walking' },
  { label: 'Running', value: 'Running' },
  { label: 'Cycling', value: 'Cycling' },
]

export function ActivityHistoryPage() {
  const navigate = useNavigate()
  const { historyState, loadHistory } = useActivityViewModel()

  const columns: TableColumn<ActivityHistoryItem>[] = [
    {
      key: 'type',
      header: 'Workout',
      render: (row) => <Badge tone="brand">{row.type}</Badge>,
    },
    {
      key: 'date',
      header: 'Date',
      render: (row) => (
        <span className="text-xs font-medium text-[var(--dw-text-primary)]">{row.date}</span>
      ),
    },
    {
      key: 'durationMins',
      header: 'Duration',
      render: (row) => <span className="dw-tabular text-xs">{row.durationMins} mins</span>,
    },
    {
      key: 'distanceKm',
      header: 'Distance',
      render: (row) => <span className="dw-tabular text-xs">{row.distanceKm} km</span>,
    },
    {
      key: 'caloriesKcal',
      header: 'Calories',
      render: (row) => <span className="dw-tabular text-xs font-semibold">{row.caloriesKcal} kcal</span>,
    },
  ]

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.ACTIVITY)}
        >
          Back to Activity
        </Button>

        <SegmentedControl
          options={FILTER_OPTIONS}
          value={historyState.selectedFilter}
          onChange={(val) => void loadHistory(val)}
          size="sm"
        />
      </div>

      {historyState.errorMessage && <AuthAlert tone="error" message={historyState.errorMessage} />}

      {historyState.isLoading && historyState.historyRecords.length === 0 ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Workouts"
            value={String(historyState.summary.total_workouts)}
            accentTone="brand"
            icon={<Activity className="h-5 w-5" />}
          />
          <StatCard
            title="Total Distance"
            value={`${historyState.summary.total_distance_km} km`}
            accentTone="info"
            icon={<Activity className="h-5 w-5" />}
          />
          <StatCard
            title="Calories Burned"
            value={`${historyState.summary.total_calories_kcal} kcal`}
            accentTone="warning"
            icon={<Flame className="h-5 w-5" />}
          />
          <StatCard
            title="Avg Duration"
            value={`${historyState.summary.average_duration_mins} min`}
            accentTone="success"
            icon={<Activity className="h-5 w-5" />}
          />
        </div>
      )}

      <DataTable
        columns={columns}
        data={historyState.historyRecords}
        getRowKey={(row) => row.id}
        loading={historyState.isLoading && historyState.historyRecords.length === 0}
        emptyTitle="No workouts recorded"
        emptyDescription="Log your first walking, running, or cycling workout to track progress."
        emptyAction={
          <Button size="sm" pill shimmer onClick={() => navigate(ROUTES.ACTIVITY)}>
            Log Workout
          </Button>
        }
      />
    </div>
  )
}

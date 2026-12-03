import { useEffect } from 'react'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useSettingsViewModel } from '@/viewmodels/useSettingsViewModel'

const RANGE_OPTIONS = [
  { label: '7 Days', value: '7' },
  { label: '30 Days', value: '30' },
  { label: '90 Days', value: '90' },
  { label: 'All Time', value: 'all' },
]

export function ExportRecordsPage() {
  const navigate = useNavigate()
  const { exportState, exportRecords } = useSettingsViewModel({ autoLoad: false })

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void exportRecords('30')
    }, 0)
    return () => window.clearTimeout(timer)
  }, [exportRecords])

  const data = exportState.exportedData

  const handleDownloadCsv = () => {
    if (!data) return
    const lines = [
      'DiaWell Clinical Export',
      `Patient,${data.patient.name}`,
      `Email,${data.patient.email}`,
      `Period,${data.summary.period_label}`,
      `Average Glucose,${data.summary.average_glucose} mg/dL`,
      `Estimated HbA1c,${data.summary.estimated_hba1c}%`,
      `Total Meals,${data.summary.total_meals_logged}`,
      `Medication Adherence,${data.summary.adherence_percent}%`,
      `Total Workouts,${data.summary.total_workouts}`,
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `diawell-report-${exportState.selectedRange}d.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.REPORTS)}
        >
          Back to Reports
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            options={RANGE_OPTIONS}
            value={exportState.selectedRange}
            onChange={(val) => void exportRecords(val)}
            size="sm"
          />
          <Button
            variant="secondary"
            size="sm"
            disabled={!data}
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={handleDownloadCsv}
          >
            Download CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            pill
            shimmer
            disabled={!data}
            leftIcon={<Printer className="h-3.5 w-3.5" />}
            onClick={() => window.print()}
          >
            Print / PDF
          </Button>
        </div>
      </div>

      {exportState.errorMessage && <AuthAlert tone="error" message={exportState.errorMessage} />}

      {exportState.isLoading && !data ? (
        <SkeletonStatGrid count={4} />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Average Glucose"
              value={`${data.summary.average_glucose} mg/dL`}
              subtitle={`Est. HbA1c: ${data.summary.estimated_hba1c}%`}
              accentTone="brand"
              icon={<Printer className="h-5 w-5" />}
            />
            <StatCard
              title="In Target"
              value={`${data.summary.in_target_percent}%`}
              subtitle={`${data.summary.total_glucose_readings} readings`}
              accentTone="success"
              icon={<Printer className="h-5 w-5" />}
            />
            <StatCard
              title="Medication Adherence"
              value={`${data.summary.adherence_percent}%`}
              subtitle={`${data.summary.taken_medications}/${data.summary.total_medications} taken`}
              accentTone="warning"
              icon={<Printer className="h-5 w-5" />}
            />
            <StatCard
              title="Workouts"
              value={String(data.summary.total_workouts)}
              subtitle={`${data.summary.total_activity_mins} mins total`}
              accentTone="info"
              icon={<Printer className="h-5 w-5" />}
            />
          </div>

          <Card>
            <CardHeader
              title={`Patient Summary: ${data.patient.name}`}
              description={`${data.summary.period_label} · Care Status: ${data.summary.care_status}`}
            />
            <CardBody className="text-xs text-[var(--dw-text-secondary)] space-y-1">
              <p>Diabetes Type: {data.patient.diabetes_type || 'Type 2'}</p>
              <p>
                Glucose Readings: {data.glucose_readings.length} · Food Logs:{' '}
                {data.food_logs.length} · Medications: {data.medications.length} · Activity Logs:{' '}
                {data.activity_logs.length}
              </p>
            </CardBody>
          </Card>
        </>
      ) : null}
    </div>
  )
}

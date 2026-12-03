import { useEffect, useState } from 'react'
import { ArrowLeft, Sparkles, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useGlucoseViewModel } from '@/viewmodels/useGlucoseViewModel'

export function ReadingDetailsPage() {
  const { readingId } = useParams<{ readingId: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { detailsState, loadReadingDetails, deleteReading } = useGlucoseViewModel({
    autoLoad: false,
  })
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    const idNum = readingId ? Number(readingId) : null
    const timer = window.setTimeout(() => {
      void loadReadingDetails(idNum && Number.isFinite(idNum) ? idNum : null)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [readingId, loadReadingDetails])

  const handleDelete = async () => {
    if (!detailsState.details) return
    const ok = await deleteReading(detailsState.details.id)
    setConfirmOpen(false)
    if (!ok) return
    toast.success('Reading deleted', 'Glucose record removed from your history.')
    navigate(ROUTES.GLUCOSE_HISTORY, { replace: true })
  }

  const details = detailsState.details

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.GLUCOSE_HISTORY)}
        >
          Back to History
        </Button>

        {details && (
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => setConfirmOpen(true)}
          >
            Delete Reading
          </Button>
        )}
      </div>

      {detailsState.errorMessage && <AuthAlert tone="error" message={detailsState.errorMessage} />}

      {detailsState.isLoading || !details ? (
        <Skeleton className="h-64 w-full rounded-[18px]" />
      ) : (
        <>
          <Card>
            <CardHeader
              title={`${details.reading_value} ${details.unit}`}
              description={details.date_time_label}
              action={<Badge tone="brand">{details.reading_type}</Badge>}
            />
            <CardBody className="space-y-4">
              <div className="rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--dw-text-muted)]">
                  Notes
                </p>
                <p className="mt-1 text-sm text-[var(--dw-text-primary)]">
                  {details.notes?.trim() || 'No notes recorded for this reading.'}
                </p>
              </div>

              {details.ai_trend_summary && (
                <div className="rounded-xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--dw-brand-soft-text)]">
                    <Sparkles className="h-4 w-4" />
                    <span>Trend Summary</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--dw-text-primary)]">
                    {details.ai_trend_summary}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          {details.recent_readings.length > 0 && (
            <Card>
              <CardHeader title="Nearby Readings" />
              <CardBody className="space-y-2">
                {details.recent_readings.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => navigate(`/app/glucose/reading/${pt.id}`)}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--dw-border)] px-4 py-2.5 text-left text-xs hover:border-[var(--dw-brand-primary)] cursor-pointer transition-colors"
                  >
                    <span className="font-medium text-[var(--dw-text-secondary)]">
                      {pt.date} · {pt.time}
                    </span>
                    <span className="dw-tabular font-bold text-[var(--dw-text-primary)]">
                      {pt.value} mg/dL
                    </span>
                  </button>
                ))}
              </CardBody>
            </Card>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete this glucose reading?"
        description="This reading will be permanently removed from your clinical history."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        loading={detailsState.isDeleting}
      />
    </div>
  )
}

import { useState } from 'react'
import { ArrowLeft, Pill, Trash2 } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Dialog'
import type { MedicationItem } from '@/data/models/meds'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useMedsViewModel } from '@/viewmodels/useMedsViewModel'

export function MedicationDetailPage() {
  const { medId } = useParams<{ medId: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()

  const passedMed = (location.state as { med?: MedicationItem } | null)?.med
  const { listState, detailState, updateMedicationStatus, deleteMedication } = useMedsViewModel()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const med =
    passedMed ?? listState.data?.medications.find((item) => String(item.id) === medId) ?? null

  const handleStatus = async (status: string) => {
    if (!med) return
    const ok = await updateMedicationStatus(med.id, status, { medicationName: med.name })
    if (ok) {
      toast.success('Updated', `${med.name} marked as ${status}.`)
      navigate(ROUTES.MEDS)
    }
  }

  const handleDelete = async () => {
    if (!med) return
    const ok = await deleteMedication(med.id)
    setConfirmOpen(false)
    if (ok) {
      toast.success('Deleted', `${med.name} reminder removed.`)
      navigate(ROUTES.MEDS, { replace: true })
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.MEDS)}
        >
          Back to Medications
        </Button>

        {med && (
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => setConfirmOpen(true)}
          >
            Delete
          </Button>
        )}
      </div>

      {detailState.errorMessage && <AuthAlert tone="error" message={detailState.errorMessage} />}

      {!med ? (
        <Card>
          <CardBody>
            <p className="text-xs text-[var(--dw-text-muted)]">
              Medication reminder not found. Return to Medications list.
            </p>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardHeader
            title={med.name}
            description={`${med.dose} · ${med.reminder_time} (${med.timing})`}
            action={<Badge tone="brand">{med.status}</Badge>}
          />
          <CardBody className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-[var(--dw-border)] p-3">
                <p className="text-[var(--dw-text-muted)]">Frequency</p>
                <p className="mt-1 font-semibold text-[var(--dw-text-primary)]">{med.frequency}</p>
              </div>
              <div className="rounded-xl border border-[var(--dw-border)] p-3">
                <p className="text-[var(--dw-text-muted)]">Category</p>
                <p className="mt-1 font-semibold text-[var(--dw-text-primary)]">
                  {med.category || 'Prescription'}
                </p>
              </div>
            </div>

            {med.notes && (
              <p className="rounded-xl border border-[var(--dw-border)] p-3 text-xs text-[var(--dw-text-secondary)]">
                {med.notes}
              </p>
            )}

            <div className="flex flex-wrap gap-2 border-t border-[var(--dw-border)] pt-4">
              {['Taken', 'Snoozed', 'Skipped', 'Missed'].map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={status === 'Taken' ? 'primary' : 'secondary'}
                  loading={detailState.isUpdating}
                  leftIcon={status === 'Taken' ? <Pill className="h-3.5 w-3.5" /> : undefined}
                  onClick={() => void handleStatus(status)}
                >
                  Mark {status}
                </Button>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete medication reminder?"
        description="This reminder will be permanently removed."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        loading={detailState.isUpdating}
      />
    </div>
  )
}

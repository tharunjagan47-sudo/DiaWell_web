import { useState } from 'react'
import { ArrowRight, CheckCircle2, Clock, Pill, Plus, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useMedsViewModel } from '@/viewmodels/useMedsViewModel'

function statusTone(status: string): BadgeTone {
  const s = status.toLowerCase()
  if (s === 'taken') return 'success'
  if (s === 'snoozed' || s === 'upcoming') return 'warning'
  if (s === 'missed' || s === 'skipped') return 'danger'
  return 'neutral'
}

export function MedicationsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { listState, loadMedications, updateMedicationStatus } = useMedsViewModel()
  const [busyId, setBusyId] = useState<number | null>(null)

  const data = listState.data

  const handleStatus = async (id: number, name: string, status: string, snoozeMinutes?: number) => {
    setBusyId(id)
    const ok = await updateMedicationStatus(id, status, {
      medicationName: name,
      snoozeMinutes: snoozeMinutes ?? null,
    })
    setBusyId(null)
    if (ok) {
      toast.success('Status updated', `${name} marked as ${status}.`)
    }
  }

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Medications &amp; Reminders
          </h2>
          <p className="text-xs text-[var(--dw-text-secondary)]">
            {data?.date_label || 'Manage daily doses, snoozes, and adherence.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Input
            type="date"
            value={listState.selectedDate}
            onChange={(e) => void loadMedications(e.target.value)}
            containerClassName="w-40"
          />
          <Link to={ROUTES.MEDS_SEARCH}>
            <Button variant="primary" size="sm" pill shimmer leftIcon={<Search className="h-3.5 w-3.5" />}>
              Search &amp; Add
            </Button>
          </Link>
        </div>
      </div>

      {listState.errorMessage && <AuthAlert tone="error" message={listState.errorMessage} />}

      {listState.isLoading && !data ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Scheduled"
            value={String(data?.stats.total ?? 0)}
            accentTone="brand"
            icon={<Pill className="h-5 w-5" />}
          />
          <StatCard
            title="Taken"
            value={String(data?.stats.taken ?? 0)}
            accentTone="success"
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
          <StatCard
            title="Upcoming"
            value={String(data?.stats.upcoming ?? 0)}
            accentTone="warning"
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            title="Adherence"
            value={`${data?.stats.adherence_percent ?? 0}%`}
            accentTone="info"
            icon={<Pill className="h-5 w-5" />}
          />
        </div>
      )}

      <Card>
        <CardHeader
          title="Scheduled Medications"
          action={
            <Link to={ROUTES.MEDS_ADD}>
              <Button variant="soft" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                Custom Reminder
              </Button>
            </Link>
          }
        />
        <CardBody>
          {!data || data.medications.length === 0 ? (
            <EmptyState
              icon={<Pill className="h-5 w-5" />}
              title="No medications scheduled"
              description="Search the medication catalog or add a custom reminder."
              action={
                <Button size="sm" pill shimmer onClick={() => navigate(ROUTES.MEDS_SEARCH)}>
                  Add Medication
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {data.medications.map((med) => (
                <div
                  key={med.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/50 px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/app/medications/reminder/${med.id}`, { state: { med } })}
                    className="min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[var(--dw-text-primary)]">
                        {med.name}
                      </span>
                      <Badge tone={statusTone(med.status)} dot>
                        {med.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--dw-text-muted)]">
                      {med.dose} · {med.reminder_time} · {med.timing} · {med.frequency}
                    </p>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="soft"
                      loading={busyId === med.id}
                      onClick={() => void handleStatus(med.id, med.name, 'Taken')}
                    >
                      Take
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyId === med.id}
                      onClick={() => void handleStatus(med.id, med.name, 'Snoozed', 15)}
                    >
                      Snooze 15m
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        navigate(`/app/medications/reminder/${med.id}`, { state: { med } })
                      }
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

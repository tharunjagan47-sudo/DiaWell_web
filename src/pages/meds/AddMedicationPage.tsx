import { useState, type FormEvent } from 'react'
import { ArrowLeft, Pill, Save } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input, Select, Textarea } from '@/components/ui/Input'
import type { CatalogMedicationItem } from '@/data/models/meds'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useMedsViewModel } from '@/viewmodels/useMedsViewModel'
import { formatLocalIsoDate } from '@/viewmodels/viewModelUtils'

interface AddMedLocationState {
  catalogItem?: CatalogMedicationItem
}

export function AddMedicationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const catalogItem = (location.state as AddMedLocationState | null)?.catalogItem

  const { setReminderState, addMedication } = useMedsViewModel({ autoLoad: false })

  const [name, setName] = useState(catalogItem?.name ?? '')
  const [dose, setDose] = useState(catalogItem?.dose || catalogItem?.primary_strength || '')
  const [reminderTime, setReminderTime] = useState('8:00 AM')
  const [reminderDate, setReminderDate] = useState(formatLocalIsoDate())
  const [timing, setTiming] = useState(catalogItem?.timing || 'After Meal')
  const [frequency, setFrequency] = useState('Daily')
  const [notes, setNotes] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (setReminderState.isSaving) return

    const ok = await addMedication({
      name,
      dose,
      reminder_time: reminderTime,
      reminder_date: reminderDate,
      timing,
      frequency,
      notes,
      therapeutic_class: catalogItem?.category ?? null,
      category: catalogItem?.category ?? null,
      manufacturer: catalogItem?.manufacturer ?? null,
      primary_ingredient: catalogItem?.primary_ingredient ?? null,
      packaging: catalogItem?.packaging ?? null,
      dosage_form: catalogItem?.dosage_form ?? null,
    })

    if (!ok) return
    toast.success('Reminder saved', `${name} scheduled for ${reminderTime}.`)
    navigate(ROUTES.MEDS, { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => navigate(ROUTES.MEDS)}
      >
        Back to Medications
      </Button>

      <Card>
        <CardHeader
          title="Schedule Medication Reminder"
          description="Set dosage, timing relative to meals, and recurrence."
          action={<Pill className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-4">
          {setReminderState.errorMessage && (
            <AuthAlert tone="error" message={setReminderState.errorMessage} />
          )}

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <Input
              label="Medication Name"
              placeholder="e.g. Metformin 500mg"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Dosage"
                placeholder="e.g. 1 Tablet"
                value={dose}
                onChange={(e) => setDose(e.target.value)}
                required
              />
              <Input
                label="Reminder Time"
                placeholder="e.g. 8:00 AM"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                required
              />
              <Input
                label="Start Date"
                type="date"
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
                required
              />
              <Select
                label="Meal Timing"
                value={timing}
                options={['Before Meal', 'After Meal', 'With Meal', 'Empty Stomach', 'Bedtime'].map(
                  (t) => ({ label: t, value: t }),
                )}
                onChange={(e) => setTiming(e.target.value)}
              />
              <Select
                label="Frequency"
                value={frequency}
                options={['Daily', 'Twice Daily', 'Weekly', 'As Needed'].map((f) => ({
                  label: f,
                  value: f,
                }))}
                onChange={(e) => setFrequency(e.target.value)}
                containerClassName="sm:col-span-2"
              />
            </div>

            <Textarea
              label="Notes (Optional)"
              placeholder="Special instructions..."
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="flex justify-end border-t border-[var(--dw-border)] pt-4">
              <Button
                type="submit"
                variant="primary"
                pill
                shimmer
                loading={setReminderState.isSaving}
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Reminder
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

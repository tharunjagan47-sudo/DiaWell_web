import type { FormEvent } from 'react'
import { ArrowLeft, Droplets, Save } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'
import { useGlucoseViewModel } from '@/viewmodels/useGlucoseViewModel'

const READING_WINDOWS = ['Fasting', 'Before Meal', 'Post-Meal', 'Bedtime', 'Random'] as const

export function LogGlucosePage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { logState, setLogField, logGlucose } = useGlucoseViewModel({ autoLoad: false })

  const numericVal = Number(logState.readingValue)
  const zoneBadge =
    logState.readingValue.trim() && Number.isFinite(numericVal)
      ? numericVal < 70
        ? { label: 'Low (< 70 mg/dL)', tone: 'danger' as const }
        : numericVal > 180
          ? { label: 'Elevated (> 180 mg/dL)', tone: 'warning' as const }
          : { label: 'Target Zone', tone: 'success' as const }
      : null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (logState.isLoading) return

    const val = Number(logState.readingValue)
    const ok = await logGlucose()
    if (!ok) return

    if (val < 70) {
      toast.warning(
        `Low glucose logged (${val} mg/dL)`,
        'Take 15g fast-acting carbs and recheck in 15 minutes.',
      )
    } else if (val > 180) {
      toast.warning(
        `Elevated glucose logged (${val} mg/dL)`,
        'Stay hydrated and consider a gentle 15-minute walk.',
      )
    } else {
      toast.success('Glucose reading logged', `${val} mg/dL (${logState.readingType}) saved.`)
    }
    navigate(ROUTES.GLUCOSE_HISTORY, { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.GLUCOSE_HISTORY)}
        >
          Back to History
        </Button>
        {zoneBadge && (
          <Badge tone={zoneBadge.tone} dot>
            {zoneBadge.label}
          </Badge>
        )}
      </div>

      <Card>
        <CardHeader
          title="Log Blood Glucose"
          description="Record a fasting, pre-meal, post-meal, or bedtime reading."
          action={<Droplets className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-5">
          {logState.errorMessage && <AuthAlert tone="error" message={logState.errorMessage} />}

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <Input
              label="Glucose Reading"
              type="number"
              min={20}
              max={700}
              step="1"
              unit="mg/dL"
              placeholder="e.g. 112"
              value={logState.readingValue}
              disabled={logState.isLoading}
              onChange={(e) => setLogField('readingValue', e.target.value)}
              required
            />

            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[var(--dw-text-primary)]">
                Reading Window
              </p>
              <div className="flex flex-wrap gap-2">
                {READING_WINDOWS.map((windowName) => {
                  const selected = logState.readingType === windowName
                  return (
                    <button
                      key={windowName}
                      type="button"
                      onClick={() => setLogField('readingType', windowName)}
                      className={cn(
                        'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                        selected
                          ? 'dw-brand-gradient border-transparent text-white shadow-[var(--dw-shadow-brand)]'
                          : 'border-[var(--dw-border)] bg-[var(--dw-surface-elevated)] text-[var(--dw-text-secondary)] hover:border-[var(--dw-brand-primary)]',
                      )}
                    >
                      {windowName}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Date"
                type="date"
                value={logState.readingDate}
                disabled={logState.isLoading}
                onChange={(e) => setLogField('readingDate', e.target.value)}
                required
              />
              <Input
                label="Time"
                type="text"
                placeholder="e.g. 08:30 AM"
                value={logState.readingTime}
                disabled={logState.isLoading}
                onChange={(e) => setLogField('readingTime', e.target.value)}
                required
              />
            </div>

            <Textarea
              label="Notes (Optional)"
              placeholder="e.g. Before breakfast, after 20-min walk"
              rows={3}
              value={logState.notes}
              disabled={logState.isLoading}
              onChange={(e) => setLogField('notes', e.target.value)}
            />

            <div className="flex justify-end gap-3 border-t border-[var(--dw-border)] pt-4">
              <Button
                type="submit"
                variant="primary"
                pill
                shimmer
                loading={logState.isLoading}
                leftIcon={<Save className="h-4 w-4" />}
              >
                {logState.isLoading ? 'Saving Reading...' : 'Save Reading'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

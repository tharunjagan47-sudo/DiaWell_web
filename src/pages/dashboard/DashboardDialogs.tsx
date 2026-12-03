import { useState, type ReactNode } from 'react'
import { ArrowRight, Flame, Target } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'

export interface TargetEditDialogProps {
  open: boolean
  onClose: () => void
  initialFasting: number
  initialPostmeal: number
  saving?: boolean
  onSave: (fasting: number, postmeal: number) => Promise<void> | void
}

export function TargetEditDialog({
  open,
  onClose,
  initialFasting,
  initialPostmeal,
  saving = false,
  onSave,
}: TargetEditDialogProps) {
  const [fasting, setFasting] = useState(String(initialFasting))
  const [postmeal, setPostmeal] = useState(String(initialPostmeal))
  const [error, setError] = useState<string | null>(null)

  const handleSave = async () => {
    const fVal = Number(fasting)
    const pVal = Number(postmeal)
    if (!Number.isFinite(fVal) || fVal < 50 || fVal > 300) {
      setError('Fasting target must be between 50 and 300 mg/dL.')
      return
    }
    if (!Number.isFinite(pVal) || pVal < 70 || pVal > 350) {
      setError('Post-meal target must be between 70 and 350 mg/dL.')
      return
    }
    setError(null)
    await onSave(Math.round(fVal), Math.round(pVal))
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit Target Blood Sugar"
      description="Customize your fasting and post-meal glucose targets synced to your profile."
      icon={<Target className="h-5 w-5" />}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" shimmer loading={saving} onClick={handleSave}>
            Save Targets
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Fasting Target"
            type="number"
            min={50}
            max={300}
            unit="mg/dL"
            value={fasting}
            onChange={(e) => {
              setFasting(e.target.value)
              if (error) setError(null)
            }}
          />
          <Input
            label="Post-Meal Target"
            type="number"
            min={70}
            max={350}
            unit="mg/dL"
            value={postmeal}
            onChange={(e) => {
              setPostmeal(e.target.value)
              if (error) setError(null)
            }}
          />
        </div>
        {error && <p className="text-xs font-medium text-[var(--dw-danger-text)]">{error}</p>}
      </div>
    </Dialog>
  )
}

export interface StreakDetailsDialogProps {
  open: boolean
  onClose: () => void
  streakDays: number
  streakBadge: string
  onLogGlucose: () => void
  onTrackFood: () => void
}

export function StreakDetailsDialog({
  open,
  onClose,
  streakDays,
  streakBadge,
  onLogGlucose,
  onTrackFood,
}: StreakDetailsDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Logging Consistency Streak"
      description={streakBadge || 'Track daily glucose, meals, or activity to grow your streak.'}
      icon={<Flame className="h-5 w-5 text-[#F59E0B]" />}
      footer={
        <>
          <Button variant="secondary" onClick={onTrackFood}>
            Log Meal
          </Button>
          <Button variant="primary" shimmer onClick={onLogGlucose}>
            Log Glucose
          </Button>
        </>
      }
    >
      <div className="rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/60 p-4 text-center space-y-1.5">
        <p className="dw-tabular text-3xl font-bold text-[var(--dw-text-primary)]">
          {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
        </p>
        <p className="text-xs text-[var(--dw-text-secondary)]">
          {streakDays > 0
            ? 'Consecutive days with recorded glucose, nutrition, or workout activity.'
            : 'Log a reading or meal today to start your consistency streak.'}
        </p>
      </div>
    </Dialog>
  )
}

export interface MetricZoomItem {
  title: string
  value: string
  subtitle: string
  statusText: string
  statusTone: BadgeTone
  icon: ReactNode
  primaryLabel: string
  primaryValue: string
  secondaryLabel: string
  secondaryValue: string
  actionLabel: string
  onAction: () => void
  secondaryActionLabel?: string
  onSecondaryAction?: () => void
}

export function MetricZoomDialog({
  metric,
  onClose,
}: {
  metric: MetricZoomItem | null
  onClose: () => void
}) {
  if (!metric) return null

  return (
    <Dialog
      open={Boolean(metric)}
      onClose={onClose}
      title={metric.title}
      description={metric.subtitle}
      icon={metric.icon}
      footer={
        <>
          {metric.secondaryActionLabel && metric.onSecondaryAction && (
            <Button variant="secondary" onClick={metric.onSecondaryAction}>
              {metric.secondaryActionLabel}
            </Button>
          )}
          <Button
            variant="primary"
            shimmer
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={metric.onAction}
          >
            {metric.actionLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/60 p-4">
          <span className="dw-tabular text-2xl font-bold text-[var(--dw-text-primary)]">
            {metric.value}
          </span>
          <Badge tone={metric.statusTone} dot>
            {metric.statusText}
          </Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--dw-border)] p-3">
            <p className="text-[11px] font-medium text-[var(--dw-text-muted)]">
              {metric.primaryLabel}
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--dw-text-primary)]">
              {metric.primaryValue}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--dw-border)] p-3">
            <p className="text-[11px] font-medium text-[var(--dw-text-muted)]">
              {metric.secondaryLabel}
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--dw-text-primary)]">
              {metric.secondaryValue}
            </p>
          </div>
        </div>
      </div>
    </Dialog>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Activity, ArrowRight, Flame, Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useActivityViewModel } from '@/viewmodels/useActivityViewModel'

export function ActivityPage({ defaultActivity }: { defaultActivity?: string }) {
  const [searchParams] = useSearchParams()
  const toast = useToast()
  const { trackingState, logWorkout } = useActivityViewModel()

  const paramActivity = searchParams.get('activity')
  const paramDuration = searchParams.get('duration')
  const autoStart = searchParams.get('autostart') === '1'

  const [activityType, setActivityType] = useState(paramActivity || defaultActivity || 'Walking')
  const [durationMins, setDurationMins] = useState(paramDuration || '30')
  const [distanceKm, setDistanceKm] = useState('2.4')
  const [caloriesKcal, setCaloriesKcal] = useState('140')
  const [glucoseBefore, setGlucoseBefore] = useState('')
  const [glucoseAfter, setGlucoseAfter] = useState('')
  const [notes, setNotes] = useState('')

  const [timerRunning, setTimerRunning] = useState(autoStart)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const rem = secs % 60
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
  }

  const handleApplyTimer = () => {
    setTimerRunning(false)
    const mins = Math.max(1, Math.round(elapsedSeconds / 60))
    setDurationMins(String(mins))
    const speedKmh = activityType === 'Cycling' ? 16 : activityType === 'Running' ? 8.5 : 4.8
    const kcalPerMin = activityType === 'Running' ? 10 : activityType === 'Cycling' ? 7.5 : 4.5
    setDistanceKm(((speedKmh * mins) / 60).toFixed(1))
    setCaloriesKcal(String(Math.round(kcalPerMin * mins)))
    toast.info('Timer applied', `${mins} min ${activityType} metrics filled below.`)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (trackingState.isLoggingWorkout) return

    const ok = await logWorkout({
      activity_type: activityType,
      duration_mins: Number(durationMins) || 0,
      distance_km: Number(distanceKm) || 0,
      calories_kcal: Number(caloriesKcal) || 0,
      glucose_before: glucoseBefore ? Number(glucoseBefore) : null,
      glucose_after: glucoseAfter ? Number(glucoseAfter) : null,
      notes: notes || null,
    })

    if (ok) {
      toast.success('Workout logged', `${activityType} (${durationMins} mins) saved.`)
      setNotes('')
    }
  }

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Activity &amp; Fitness
          </h2>
          <p className="text-xs text-[var(--dw-text-secondary)]">
            AI-calibrated movement plans and workout logging with glucose impact tracking.
          </p>
        </div>
        <Link to={ROUTES.ACTIVITY_HISTORY}>
          <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
            Workout History
          </Button>
        </Link>
      </div>

      {trackingState.errorMessage && (
        <AuthAlert tone="error" message={trackingState.errorMessage} />
      )}

      {trackingState.safetyGuidance && (
        <AuthAlert
          tone="info"
          title="Clinical Safety Guidance"
          message={trackingState.safetyGuidance}
        />
      )}

      {trackingState.isLoading && trackingState.recommendations.length === 0 ? (
        <SkeletonStatGrid count={3} />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {trackingState.recommendations.map((rec) => (
            <Card
              key={rec.activity}
              variant="interactive"
              padding="md"
              className="cursor-pointer space-y-2"
              onClick={() => {
                setActivityType(rec.activity)
                if (rec.duration_minutes) setDurationMins(String(rec.duration_minutes))
                if (rec.distance_km) setDistanceKm(String(rec.distance_km))
                if (rec.estimated_calories_burned) {
                  setCaloriesKcal(String(Math.round(rec.estimated_calories_burned)))
                }
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--dw-text-primary)]">{rec.activity}</h3>
                <Badge tone="brand">{rec.intensity}</Badge>
              </div>
              <p className="text-xs text-[var(--dw-text-secondary)]">{rec.reason}</p>
              <p className="text-[11px] font-medium text-[var(--dw-text-muted)]">
                {rec.duration_minutes ?? 30} min · {rec.estimated_calories_burned ?? 120} kcal
              </p>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader
          title={`Live ${activityType} Tracker`}
          description="Start the timer during your session and apply elapsed minutes, distance, and calories automatically."
        />
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div className="dw-tabular text-3xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            {formatTimer(elapsedSeconds)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={timerRunning ? 'secondary' : 'primary'}
              size="sm"
              pill
              leftIcon={timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              onClick={() => setTimerRunning((prev) => !prev)}
            >
              {timerRunning ? 'Pause' : 'Start'}
            </Button>
            <Button
              type="button"
              variant="soft"
              size="sm"
              disabled={elapsedSeconds === 0}
              onClick={handleApplyTimer}
            >
              Finish &amp; Fill
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={elapsedSeconds === 0}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => {
                setTimerRunning(false)
                setElapsedSeconds(0)
              }}
            >
              Reset
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Log Workout Session"
          action={<Activity className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Select
                label="Activity Type"
                value={activityType}
                options={['Walking', 'Running', 'Cycling', 'Yoga', 'Strength Training'].map(
                  (a) => ({ label: a, value: a }),
                )}
                onChange={(e) => setActivityType(e.target.value)}
              />
              <Input
                label="Duration"
                type="number"
                min={1}
                unit="mins"
                value={durationMins}
                onChange={(e) => setDurationMins(e.target.value)}
                required
              />
              <Input
                label="Distance"
                type="number"
                step="0.1"
                min={0}
                unit="km"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
              />
              <Input
                label="Calories Burned"
                type="number"
                min={0}
                unit="kcal"
                value={caloriesKcal}
                onChange={(e) => setCaloriesKcal(e.target.value)}
              />
              <Input
                label="Glucose Before (Optional)"
                type="number"
                unit="mg/dL"
                value={glucoseBefore}
                onChange={(e) => setGlucoseBefore(e.target.value)}
              />
              <Input
                label="Glucose After (Optional)"
                type="number"
                unit="mg/dL"
                value={glucoseAfter}
                onChange={(e) => setGlucoseAfter(e.target.value)}
              />
            </div>

            <Textarea
              label="Notes (Optional)"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="flex items-center justify-between border-t border-[var(--dw-border)] pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--dw-text-muted)]">
                <ShieldCheck className="h-4 w-4 text-[var(--dw-success)]" />
                Syncs with your weekly report
              </span>
              <Button
                type="submit"
                variant="primary"
                pill
                shimmer
                loading={trackingState.isLoggingWorkout}
                leftIcon={<Flame className="h-4 w-4" />}
              >
                Log Workout
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

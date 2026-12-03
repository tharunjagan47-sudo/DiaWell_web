import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Plus, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import { profileRepository } from '@/data/repository/profileRepository'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'
import { useProfileViewModel } from '@/viewmodels/useProfileViewModel'

const HEALTH_FOCUS_OPTIONS = [
  { label: 'Glucose Control', value: 'Glucose Control' },
  { label: 'Weight Management', value: 'Weight Management' },
  { label: 'Heart & Metabolic Health', value: 'Heart & Metabolic Health' },
  { label: 'Medication Adherence', value: 'Medication Adherence' },
]

const BLOOD_GROUP_OPTIONS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((group) => ({
  label: group,
  value: group,
}))

const DIET_CHOICES = [
  'Non-Vegetarian',
  'Low-Carb / Keto',
  'Vegetarian',
  'Vegan',
  'Pescatarian',
]

const ALLERGY_CHOICES = ['Nuts', 'Lactose / Dairy', 'Gluten', 'Seafood', 'Soy', 'Shellfish']

const ACTIVITY_LEVEL_OPTIONS = [
  'Sedentary (Little or no exercise)',
  'Light Exercise (1-2 days/week)',
  'Moderate (3-5 days/week)',
  'Active (Daily workout)',
].map((level) => ({ label: level, value: level }))

export function HealthPreferencesSetupPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { session } = useAuth()
  const { uiState, saveHealthPreferences, clearStatus } = useProfileViewModel({ autoLoad: false })

  const [healthFocus, setHealthFocus] = useState('Glucose Control')
  const [bloodGroup, setBloodGroup] = useState('O+')
  const [activityLevel, setActivityLevel] = useState('Moderate (3-5 days/week)')
  const [selectedDiets, setSelectedDiets] = useState<string[]>(['Non-Vegetarian', 'Low-Carb / Keto'])
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(['Nuts'])

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      const result = await profileRepository.getHealthPreferences(controller.signal)
      if (!controller.signal.aborted && result.ok && result.data.is_configured) {
        setHealthFocus(result.data.health_focus || 'Glucose Control')
        setBloodGroup(result.data.blood_group || 'O+')
        setActivityLevel(result.data.activity_level || 'Moderate (3-5 days/week)')
        if (result.data.dietary_preferences.length > 0) {
          setSelectedDiets(result.data.dietary_preferences)
        }
        setSelectedAllergies(result.data.allergies ?? [])
      }
    })()
    return () => controller.abort()
  }, [])

  const toggleItem = (item: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (uiState.isSaving) return

    const ok = await saveHealthPreferences({
      user_id: session?.userId,
      blood_group: bloodGroup,
      health_focus: healthFocus,
      dietary_preferences: selectedDiets,
      allergies: selectedAllergies,
      activity_level: activityLevel,
    })

    if (!ok) return

    toast.success('Workspace personalized', 'Welcome to your DiaWell clinical dashboard.')
    navigate(ROUTES.HOME, { replace: true })
  }

  return (
    <Card padding="lg" className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <Badge tone="brand" dot>
            Step 2 of 2 · Health &amp; Dietary Preferences
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Personalize your routine
          </h1>
          <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
            Configure blood group, dietary exclusions, and movement targets used by AI Meal &amp;
            Activity planners.
          </p>
        </div>
        <ShieldCheck className="h-6 w-6 shrink-0 text-[var(--dw-success)]" />
      </div>

      {/* Step Progress */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--dw-bg-secondary)]">
        <div className="h-full w-full rounded-full dw-brand-gradient transition-all duration-300" />
      </div>

      {uiState.errorMessage && (
        <AuthAlert tone="error" message={uiState.errorMessage} onDismiss={clearStatus} />
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Primary Health Focus"
            value={healthFocus}
            options={HEALTH_FOCUS_OPTIONS}
            disabled={uiState.isSaving}
            onChange={(e) => setHealthFocus(e.target.value)}
          />

          <Select
            label="Blood Group"
            value={bloodGroup}
            options={BLOOD_GROUP_OPTIONS}
            disabled={uiState.isSaving}
            onChange={(e) => setBloodGroup(e.target.value)}
          />

          <Select
            label="Activity & Exercise Routine"
            value={activityLevel}
            options={ACTIVITY_LEVEL_OPTIONS}
            disabled={uiState.isSaving}
            containerClassName="sm:col-span-2"
            onChange={(e) => setActivityLevel(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-[var(--dw-text-primary)]">
            Dietary Preferences
          </p>
          <div className="flex flex-wrap gap-2">
            {DIET_CHOICES.map((diet) => {
              const selected = selectedDiets.includes(diet)
              return (
                <button
                  key={diet}
                  type="button"
                  onClick={() => toggleItem(diet, setSelectedDiets)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                    selected
                      ? 'dw-brand-gradient border-transparent text-white shadow-[var(--dw-shadow-brand)]'
                      : 'border-[var(--dw-border)] bg-[var(--dw-surface-elevated)] text-[var(--dw-text-secondary)] hover:border-[var(--dw-brand-primary)]',
                  )}
                >
                  {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  <span>{diet}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-[var(--dw-text-primary)]">
            Food Allergies &amp; Sensitivities
          </p>
          <div className="flex flex-wrap gap-2">
            {ALLERGY_CHOICES.map((allergy) => {
              const selected = selectedAllergies.includes(allergy)
              return (
                <button
                  key={allergy}
                  type="button"
                  onClick={() => toggleItem(allergy, setSelectedAllergies)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                    selected
                      ? 'border-[var(--dw-danger)] bg-[var(--dw-danger)] text-white'
                      : 'border-[var(--dw-border)] bg-[var(--dw-surface-elevated)] text-[var(--dw-text-secondary)] hover:border-[var(--dw-danger)]',
                  )}
                >
                  {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  <span>{allergy}</span>
                </button>
              )
            })}
          </div>
        </div>

        <AuthAlert
          tone="info"
          message="Your preferences personalize meal and activity suggestions for steady daily glucose balance."
        />

        <div className="flex flex-wrap justify-between gap-3 border-t border-[var(--dw-border)] pt-4">
          <Link to={ROUTES.SETUP_PROFILE}>
            <Button type="button" variant="secondary" disabled={uiState.isSaving}>
              Back to Step 1
            </Button>
          </Link>

          <Button
            type="submit"
            variant="primary"
            pill
            shimmer
            loading={uiState.isSaving}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {uiState.isSaving ? 'Saving Preferences...' : 'Save & Open Dashboard'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

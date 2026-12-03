import { useState, type FormEvent } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useProfileViewModel } from '@/viewmodels/useProfileViewModel'

const DIABETES_TYPE_OPTIONS = [
  { label: 'Type 2 Diabetes', value: 'Type 2' },
  { label: 'Type 1 Diabetes', value: 'Type 1' },
  { label: 'Gestational Diabetes', value: 'Gestational' },
  { label: 'Pre-diabetes', value: 'Pre-diabetes' },
  { label: 'LADA / Other', value: 'LADA / Other' },
]

const GENDER_OPTIONS = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
]

interface ProfileFieldErrors {
  age?: string
  heightCm?: string
  weightKg?: string
  currentGlucose?: string
  targetGlucose?: string
}

export function ProfileSetupPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { session } = useAuth()
  const { uiState, savePatientDetails, clearStatus } = useProfileViewModel({ autoLoad: false })

  const [diabetesType, setDiabetesType] = useState(session?.diabetesType || 'Type 2')
  const [gender, setGender] = useState('Male')
  const [age, setAge] = useState(session?.age ? String(session.age) : '30')
  const [heightCm, setHeightCm] = useState(session?.heightCm ? String(session.heightCm) : '165')
  const [weightKg, setWeightKg] = useState(session?.weightKg ? String(session.weightKg) : '68')
  const [currentGlucose, setCurrentGlucose] = useState(
    session?.currentGlucoseMgDl ? String(session.currentGlucoseMgDl) : '128',
  )
  const [targetGlucose, setTargetGlucose] = useState(
    session?.targetGlucoseMgDl ? String(session.targetGlucoseMgDl) : '110',
  )
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({})

  const validateFields = (): boolean => {
    const errors: ProfileFieldErrors = {}
    const parsedAge = Number(age)
    const parsedHeight = Number(heightCm)
    const parsedWeight = Number(weightKg)
    const parsedCurrent = Number(currentGlucose)
    const parsedTarget = Number(targetGlucose)

    if (!Number.isFinite(parsedAge) || parsedAge < 18 || parsedAge > 100) {
      errors.age = 'Age must be between 18 and 100 years.'
    }
    if (!Number.isFinite(parsedHeight) || parsedHeight < 100 || parsedHeight > 250) {
      errors.heightCm = 'Height must be between 100 and 250 cm.'
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight < 30 || parsedWeight > 250) {
      errors.weightKg = 'Weight must be between 30 and 250 kg.'
    }
    if (!Number.isFinite(parsedCurrent) || parsedCurrent < 50 || parsedCurrent > 400) {
      errors.currentGlucose = 'Current glucose must be between 50 and 400 mg/dL.'
    }
    if (!Number.isFinite(parsedTarget) || parsedTarget < 50 || parsedTarget > 300) {
      errors.targetGlucose = 'Target glucose must be between 50 and 300 mg/dL.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (uiState.isSaving) return
    if (!validateFields()) return

    const ok = await savePatientDetails({
      user_id: session?.userId,
      diabetes_type: diabetesType,
      gender,
      age: Math.round(Number(age)),
      height_cm: Number(heightCm),
      weight_kg: Number(weightKg),
      current_glucose_mg_dl: Number(currentGlucose),
      target_glucose_mg_dl: Number(targetGlucose),
    })

    if (!ok) return

    toast.success('Clinical baseline saved', 'Now customize your dietary and activity preferences.')
    navigate(ROUTES.SETUP_HEALTH_PREFS)
  }

  return (
    <Card padding="lg" className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand" dot>
              Step 1 of 2 · Patient Clinical Profile
            </Badge>
            {session?.fullName && (
              <Badge tone="neutral">Patient: {session.fullName}</Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Make it personal
          </h1>
          <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
            Calibrates your target glucose band, calorie guidance, and DIVA clinical recommendations.
          </p>
        </div>
        <ShieldCheck className="h-6 w-6 shrink-0 text-[var(--dw-success)]" />
      </div>

      {/* Step Progress */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--dw-bg-secondary)]">
        <div className="h-full w-1/2 rounded-full dw-brand-gradient transition-all duration-300" />
      </div>

      {uiState.errorMessage && (
        <AuthAlert tone="error" message={uiState.errorMessage} onDismiss={clearStatus} />
      )}

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Diabetes Type"
            value={diabetesType}
            options={DIABETES_TYPE_OPTIONS}
            disabled={uiState.isSaving}
            onChange={(e) => setDiabetesType(e.target.value)}
            required
          />

          <Select
            label="Gender"
            value={gender}
            options={GENDER_OPTIONS}
            disabled={uiState.isSaving}
            onChange={(e) => setGender(e.target.value)}
            required
          />

          <Input
            label="Age"
            type="number"
            min={18}
            max={100}
            unit="yrs"
            value={age}
            error={fieldErrors.age}
            disabled={uiState.isSaving}
            onChange={(e) => {
              setAge(e.target.value)
              if (fieldErrors.age) setFieldErrors((p) => ({ ...p, age: undefined }))
            }}
            required
          />

          <Input
            label="Height"
            type="number"
            min={100}
            max={250}
            step="0.5"
            unit="cm"
            value={heightCm}
            error={fieldErrors.heightCm}
            disabled={uiState.isSaving}
            onChange={(e) => {
              setHeightCm(e.target.value)
              if (fieldErrors.heightCm) setFieldErrors((p) => ({ ...p, heightCm: undefined }))
            }}
            required
          />

          <Input
            label="Weight"
            type="number"
            min={30}
            max={250}
            step="0.5"
            unit="kg"
            value={weightKg}
            error={fieldErrors.weightKg}
            disabled={uiState.isSaving}
            onChange={(e) => {
              setWeightKg(e.target.value)
              if (fieldErrors.weightKg) setFieldErrors((p) => ({ ...p, weightKg: undefined }))
            }}
            required
          />

          <Input
            label="Current Glucose Reading"
            type="number"
            min={50}
            max={400}
            unit="mg/dL"
            value={currentGlucose}
            error={fieldErrors.currentGlucose}
            disabled={uiState.isSaving}
            onChange={(e) => {
              setCurrentGlucose(e.target.value)
              if (fieldErrors.currentGlucose) {
                setFieldErrors((p) => ({ ...p, currentGlucose: undefined }))
              }
            }}
            required
          />

          <Input
            label="Target Fasting Glucose"
            type="number"
            min={50}
            max={300}
            unit="mg/dL"
            value={targetGlucose}
            error={fieldErrors.targetGlucose}
            disabled={uiState.isSaving}
            containerClassName="sm:col-span-2"
            onChange={(e) => {
              setTargetGlucose(e.target.value)
              if (fieldErrors.targetGlucose) {
                setFieldErrors((p) => ({ ...p, targetGlucose: undefined }))
              }
            }}
            required
          />
        </div>

        <p className="text-[11px] leading-relaxed text-[var(--dw-text-muted)]">
          Suggestions support your care routine and do not replace medical advice from your physician.
        </p>

        <div className="flex justify-end gap-3 border-t border-[var(--dw-border)] pt-4">
          <Button
            type="submit"
            variant="primary"
            pill
            shimmer
            loading={uiState.isSaving}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {uiState.isSaving ? 'Saving Details...' : 'Continue to Health Preferences'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

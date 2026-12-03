import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Camera, Save, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useProfileViewModel } from '@/viewmodels/useProfileViewModel'

export function EditProfilePage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { session } = useAuth()
  const fileRef = useRef<HTMLInputElement | null>(null)

  const {
    uiState,
    loadProfile,
    updateProfile,
    uploadProfilePhoto,
    removeProfilePhoto,
    clearStatus,
  } = useProfileViewModel({ autoLoad: false })

  const [fullName, setFullName] = useState(session?.fullName ?? '')
  const [email, setEmail] = useState(session?.email ?? '')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('Male')
  const [bloodGroup, setBloodGroup] = useState('O+')
  const [diabetesType, setDiabetesType] = useState(session?.diabetesType ?? 'Type 2')
  const [age, setAge] = useState(session?.age ? String(session.age) : '')
  const [heightCm, setHeightCm] = useState(session?.heightCm ? String(session.heightCm) : '')
  const [weightKg, setWeightKg] = useState(session?.weightKg ? String(session.weightKg) : '')
  const [targetFasting, setTargetFasting] = useState(
    session?.targetGlucoseMgDl ? String(session.targetGlucoseMgDl) : '100',
  )
  const [targetPostmeal, setTargetPostmeal] = useState('140')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfile(true).then((p) => {
        if (!p) return
        setFullName(p.full_name || '')
        setEmail(p.email || '')
        setPhone(p.phone || '')
        if (p.gender) setGender(p.gender)
        if (p.blood_group) setBloodGroup(p.blood_group)
        if (p.diabetes_type) setDiabetesType(p.diabetes_type)
        if (p.age) setAge(String(p.age))
        if (p.height_cm) setHeightCm(String(p.height_cm))
        if (p.weight_kg) setWeightKg(String(p.weight_kg))
        if (p.target_fasting_glucose) setTargetFasting(String(p.target_fasting_glucose))
        if (p.target_postmeal_glucose) setTargetPostmeal(String(p.target_postmeal_glucose))
      })
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadProfile])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const ok = await updateProfile({
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      gender,
      blood_group: bloodGroup,
      diabetes_type: diabetesType,
      age: age ? Number(age) : null,
      height_cm: heightCm ? Number(heightCm) : null,
      weight_kg: weightKg ? Number(weightKg) : null,
      target_fasting_glucose: targetFasting ? Number(targetFasting) : null,
      target_postmeal_glucose: targetPostmeal ? Number(targetPostmeal) : null,
    })
    if (ok) {
      toast.success('Profile saved', 'Your clinical profile has been updated.')
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => navigate(ROUTES.SETTINGS)}
      >
        Back to Settings
      </Button>

      {uiState.errorMessage && (
        <AuthAlert tone="error" message={uiState.errorMessage} onDismiss={clearStatus} />
      )}
      {uiState.successMessage && (
        <AuthAlert tone="success" message={uiState.successMessage} onDismiss={clearStatus} />
      )}

      {uiState.isLoading && !uiState.profile ? (
        <Skeleton className="h-72 w-full rounded-[18px]" />
      ) : (
        <Card>
          <CardHeader title="Patient Profile &amp; Photo" />
          <CardBody className="space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar
                name={fullName || 'Patient'}
                src={uiState.uploadedPhotoUrl ?? session?.profilePhotoUrl}
                size="lg"
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    void uploadProfilePhoto(file, file.name).then((ok) => {
                      if (ok) toast.success('Photo uploaded')
                    })
                  }
                }}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  loading={uiState.isUploadingPhoto}
                  leftIcon={<Camera className="h-3.5 w-3.5" />}
                  onClick={() => fileRef.current?.click()}
                >
                  {uiState.isUploadingPhoto
                    ? `Uploading (${uiState.uploadProgress}%)...`
                    : 'Upload Photo'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() =>
                    void removeProfilePhoto().then((ok) => {
                      if (ok) toast.info('Profile photo removed')
                    })
                  }
                >
                  Remove
                </Button>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Select
                  label="Diabetes Type"
                  value={diabetesType}
                  options={['Type 1', 'Type 2', 'Gestational', 'Pre-diabetes', 'LADA / Other'].map(
                    (d) => ({ label: d, value: d }),
                  )}
                  onChange={(e) => setDiabetesType(e.target.value)}
                />
                <Select
                  label="Gender"
                  value={gender}
                  options={['Male', 'Female', 'Other'].map((g) => ({ label: g, value: g }))}
                  onChange={(e) => setGender(e.target.value)}
                />
                <Select
                  label="Blood Group"
                  value={bloodGroup}
                  options={['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => ({
                    label: b,
                    value: b,
                  }))}
                  onChange={(e) => setBloodGroup(e.target.value)}
                />
                <Input
                  label="Age"
                  type="number"
                  unit="yrs"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
                <Input
                  label="Height"
                  type="number"
                  unit="cm"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                />
                <Input
                  label="Weight"
                  type="number"
                  unit="kg"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
                <Input
                  label="Target Fasting Glucose"
                  type="number"
                  unit="mg/dL"
                  value={targetFasting}
                  onChange={(e) => setTargetFasting(e.target.value)}
                />
                <Input
                  label="Target Post-Meal Glucose"
                  type="number"
                  unit="mg/dL"
                  value={targetPostmeal}
                  onChange={(e) => setTargetPostmeal(e.target.value)}
                />
              </div>

              <div className="flex justify-end border-t border-[var(--dw-border)] pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  pill
                  shimmer
                  loading={uiState.isSaving}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

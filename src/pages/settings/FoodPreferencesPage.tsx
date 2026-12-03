import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useProfileViewModel } from '@/viewmodels/useProfileViewModel'

export function FoodPreferencesPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { uiState, loadFoodPreferences, saveFoodPreferences, clearStatus } = useProfileViewModel({
    autoLoad: false,
  })

  const [preferredDiet, setPreferredDiet] = useState('Vegetarian')
  const [allergiesText, setAllergiesText] = useState('')
  const [stylesText, setStylesText] = useState('')
  const [avoidText, setAvoidText] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFoodPreferences().then((prefs) => {
        if (!prefs) return
        setPreferredDiet(prefs.preferred_diet || 'Vegetarian')
        setAllergiesText((prefs.allergies ?? []).join(', '))
        setStylesText((prefs.preferred_styles ?? []).join(', '))
        setAvoidText((prefs.foods_to_avoid ?? []).join(', '))
      })
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadFoodPreferences])

  const splitCsv = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const ok = await saveFoodPreferences({
      preferred_diet: preferredDiet,
      allergies: splitCsv(allergiesText),
      preferred_styles: splitCsv(stylesText),
      foods_to_avoid: splitCsv(avoidText),
    })
    if (ok) toast.success('Food preferences saved')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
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

      <Card>
        <CardHeader title="Food &amp; Dietary Preferences" />
        <CardBody>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Select
              label="Primary Diet"
              value={preferredDiet}
              options={['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Low-Carb / Keto', 'Pescatarian'].map(
                (d) => ({ label: d, value: d }),
              )}
              onChange={(e) => setPreferredDiet(e.target.value)}
            />
            <Input
              label="Allergies (comma-separated)"
              placeholder="e.g. Nuts, Dairy"
              value={allergiesText}
              onChange={(e) => setAllergiesText(e.target.value)}
            />
            <Input
              label="Preferred Cuisines / Styles (comma-separated)"
              placeholder="e.g. South Indian, High-Fiber"
              value={stylesText}
              onChange={(e) => setStylesText(e.target.value)}
            />
            <Input
              label="Foods to Avoid (comma-separated)"
              placeholder="e.g. Refined Sugar, Fried Snacks"
              value={avoidText}
              onChange={(e) => setAvoidText(e.target.value)}
            />
            <div className="flex justify-end border-t border-[var(--dw-border)] pt-4">
              <Button
                type="submit"
                variant="primary"
                pill
                shimmer
                loading={uiState.isSaving}
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Preferences
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

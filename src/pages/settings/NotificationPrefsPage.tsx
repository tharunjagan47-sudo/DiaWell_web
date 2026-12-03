import { useState } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Switch } from '@/components/ui/Input'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useSettingsViewModel } from '@/viewmodels/useSettingsViewModel'

export function NotificationPrefsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { prefsState, saveNotificationPreferences } = useSettingsViewModel()

  const [meds, setMeds] = useState(prefsState.medicationReminders)
  const [meals, setMeals] = useState(prefsState.mealLoggingReminders)
  const [glucose, setGlucose] = useState(prefsState.glucoseCheckins)
  const [weekly, setWeekly] = useState(prefsState.weeklyReportAlerts)

  const handleSave = async () => {
    const ok = await saveNotificationPreferences({
      medication_reminders: meds,
      meal_logging_reminders: meals,
      glucose_checkins: glucose,
      weekly_report_alerts: weekly,
    })
    if (ok) toast.success('Notification preferences updated')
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

      {prefsState.errorMessage && <AuthAlert tone="error" message={prefsState.errorMessage} />}

      <Card>
        <CardHeader title="Notification Preferences" />
        <CardBody className="space-y-4">
          <Switch
            label="Medication Reminders"
            description="Receive reminders when scheduled doses are due."
            checked={meds}
            onChange={(checked) => setMeds(checked)}
          />
          <Switch
            label="Meal Logging Reminders"
            description="Gentle nudges for breakfast, lunch, and dinner logs."
            checked={meals}
            onChange={(checked) => setMeals(checked)}
          />
          <Switch
            label="Glucose Check-In Alerts"
            description="Reminders for fasting and post-meal glucose readings."
            checked={glucose}
            onChange={(checked) => setGlucose(checked)}
          />
          <Switch
            label="Weekly Report Alerts"
            description="Weekly progress summary notifications."
            checked={weekly}
            onChange={(checked) => setWeekly(checked)}
          />

          <div className="flex justify-end border-t border-[var(--dw-border)] pt-4">
            <Button
              variant="primary"
              pill
              shimmer
              loading={prefsState.isSaving}
              leftIcon={<Save className="h-4 w-4" />}
              onClick={() => void handleSave()}
            >
              Save Preferences
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

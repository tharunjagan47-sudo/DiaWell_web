import { useState } from 'react'
import { ArrowLeft, KeyRound, Lock, Shield } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input, Switch } from '@/components/ui/Input'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/routeCatalog'
import { useSettingsViewModel } from '@/viewmodels/useSettingsViewModel'

export function PrivacySecurityPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { privacyState, setAppLockEnabled } = useSettingsViewModel({ autoLoad: false })
  const [pinInput, setPinInput] = useState('')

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

      <Card>
        <CardHeader
          title="Privacy &amp; Security"
          action={<Shield className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-5">
          <Switch
            label="Workspace App Lock"
            description="Require your 4–6 digit security PIN when locking the session."
            checked={privacyState.appLock}
            onChange={(checked) => {
              setAppLockEnabled(checked)
              toast.info(checked ? 'App Lock enabled' : 'App Lock disabled')
            }}
          />

          <div className="flex items-end gap-3">
            <Input
              label="Update Security PIN"
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="4–6 digits"
              leftIcon={<Lock className="h-4 w-4" />}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              containerClassName="flex-1"
            />
            <Button
              variant="soft"
              onClick={() => {
                if (!/^\d{4,6}$/.test(pinInput)) {
                  toast.error('Invalid PIN', 'Enter a 4 to 6 digit numeric PIN.')
                  return
                }
                setAppLockEnabled(true, pinInput)
                setPinInput('')
                toast.success('Security PIN updated')
              }}
            >
              Save PIN
            </Button>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[var(--dw-border)] pt-4">
            <Link to={ROUTES.SETTINGS_CHANGE_PASSWORD}>
              <Button variant="secondary" size="sm" leftIcon={<KeyRound className="h-3.5 w-3.5" />}>
                Change Password
              </Button>
            </Link>
            <Link to={ROUTES.EXPORT_RECORDS}>
              <Button variant="secondary" size="sm">
                Export Health Data
              </Button>
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

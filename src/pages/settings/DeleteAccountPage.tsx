import { useState, type FormEvent } from 'react'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useSettingsViewModel } from '@/viewmodels/useSettingsViewModel'

export function DeleteAccountPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { logoutLocal } = useAuth()
  const { accountState, deleteAccount } = useSettingsViewModel({ autoLoad: false })
  const [password, setPassword] = useState('')

  const handleDelete = async (event: FormEvent) => {
    event.preventDefault()
    const ok = await deleteAccount(password)
    if (!ok) return
    logoutLocal()
    toast.info('Account deleted', 'Your DiaWell account and health records have been removed.')
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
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
          title="Delete DiaWell Account"
          description="This permanently deletes your profile, glucose readings, food logs, medications, and activity history."
        />
        <CardBody className="space-y-4">
          {accountState.errorMessage && (
            <AuthAlert tone="error" message={accountState.errorMessage} />
          )}

          <form className="space-y-4" onSubmit={handleDelete}>
            <Input
              label="Confirm Password"
              type="password"
              passwordToggle
              placeholder="Enter your account password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="danger"
                loading={accountState.isProcessing}
                leftIcon={<Trash2 className="h-4 w-4" />}
              >
                Permanently Delete Account
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

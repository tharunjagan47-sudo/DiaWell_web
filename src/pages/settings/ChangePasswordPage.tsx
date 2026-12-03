import { useState, type FormEvent } from 'react'
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useSettingsViewModel } from '@/viewmodels/useSettingsViewModel'

interface PasswordErrors {
  currentPassword?: string
  newPassword?: string
  confirmPassword?: string
}

export function ChangePasswordPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { passwordState, changePassword } = useSettingsViewModel({ autoLoad: false })

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<PasswordErrors>({})

  const validateFields = (): boolean => {
    const errors: PasswordErrors = {}

    if (!currentPassword.trim()) {
      errors.currentPassword = 'Please enter your current password.'
    }
    if (!newPassword.trim()) {
      errors.newPassword = 'Please enter a new password.'
    } else if (newPassword.length < 8) {
      errors.newPassword = 'New password must be at least 8 characters long.'
    } else if (newPassword === currentPassword) {
      errors.newPassword = 'New password should differ from your current password.'
    }

    if (!confirmPassword.trim()) {
      errors.confirmPassword = 'Please confirm your new password.'
    } else if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'New passwords do not match.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (passwordState.isSubmitting) return
    if (!validateFields()) return

    const ok = await changePassword(currentPassword, newPassword, confirmPassword)
    if (!ok) return

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    toast.success('Password updated', 'Your DiaWell credentials have been securely updated.')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.SETTINGS)}
        >
          Back to Settings
        </Button>
        <Badge tone="brand" dot>
          Security Credentials
        </Badge>
      </div>

      <Card>
        <CardHeader
          title="Change Account Password"
          description="Verify your current password to update credentials across web and mobile."
          action={<ShieldCheck className="h-5 w-5 text-[var(--dw-success)]" />}
        />

        <CardBody className="space-y-5">
          {passwordState.errorMessage && (
            <AuthAlert tone="error" message={passwordState.errorMessage} />
          )}

          {passwordState.isSuccess && passwordState.successMessage && (
            <AuthAlert
              tone="success"
              title="Password Changed"
              message={passwordState.successMessage}
            />
          )}

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <Input
              label="Current Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter current password"
              leftIcon={<Lock className="h-4 w-4" />}
              passwordToggle
              value={currentPassword}
              error={fieldErrors.currentPassword}
              disabled={passwordState.isSubmitting}
              onChange={(e) => {
                setCurrentPassword(e.target.value)
                if (fieldErrors.currentPassword) {
                  setFieldErrors((p) => ({ ...p, currentPassword: undefined }))
                }
              }}
              required
            />

            <Input
              label="New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              hint="Use a strong password with letters, numbers, or symbols"
              leftIcon={<KeyRound className="h-4 w-4" />}
              passwordToggle
              value={newPassword}
              error={fieldErrors.newPassword}
              disabled={passwordState.isSubmitting}
              onChange={(e) => {
                setNewPassword(e.target.value)
                if (fieldErrors.newPassword) {
                  setFieldErrors((p) => ({ ...p, newPassword: undefined }))
                }
              }}
              required
            />

            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              leftIcon={<KeyRound className="h-4 w-4" />}
              passwordToggle
              value={confirmPassword}
              error={fieldErrors.confirmPassword}
              disabled={passwordState.isSubmitting}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((p) => ({ ...p, confirmPassword: undefined }))
                }
              }}
              required
            />

            <div className="flex justify-end gap-3 border-t border-[var(--dw-border)] pt-4">
              <Button
                type="submit"
                variant="primary"
                pill
                shimmer
                loading={passwordState.isSubmitting}
                leftIcon={<KeyRound className="h-4 w-4" />}
              >
                {passwordState.isSubmitting ? 'Updating Password...' : 'Save New Password'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

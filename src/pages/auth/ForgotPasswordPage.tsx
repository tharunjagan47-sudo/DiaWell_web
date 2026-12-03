import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, KeyRound, Lock, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useAuthViewModel } from '@/viewmodels/useAuthViewModel'
import { isValidEmailAddress } from '@/viewmodels/viewModelUtils'

interface ResetErrors {
  email?: string
  newPassword?: string
  confirmPassword?: string
}

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { uiState, forgotPassword, clearMessages } = useAuthViewModel()

  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<ResetErrors>({})

  useEffect(() => {
    if (!uiState.isSuccess) return
    const timer = window.setTimeout(() => {
      navigate(ROUTES.LOGIN, { replace: true })
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [uiState.isSuccess, navigate])

  const validateFields = (): boolean => {
    const nextErrors: ResetErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your registered email address.'
    } else if (!isValidEmailAddress(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!newPassword) {
      nextErrors.newPassword = 'Please enter a new password.'
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = 'New password must be at least 8 characters long.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.'
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'New password and confirm password do not match.'
    }

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (uiState.isLoading) return
    if (!validateFields()) return

    const ok = await forgotPassword(email, newPassword, confirmPassword)
    if (!ok) return

    toast.success('Password updated', 'You can now sign in with your new password.')
  }

  return (
    <Card padding="lg" className="dw-animate-pop-in space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="info" dot>
            Account Recovery · Reset Password
          </Badge>
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dw-text-secondary)] hover:text-[var(--dw-brand-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </Link>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--dw-text-primary)]">
          Reset your password
        </h1>
        <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
          Enter your registered DiaWell email and set a new password directly.
        </p>
      </div>

      {uiState.errorMessage && (
        <AuthAlert tone="error" message={uiState.errorMessage} onDismiss={clearMessages} />
      )}

      {uiState.isSuccess && uiState.successMessage && (
        <AuthAlert
          tone="success"
          title="Password Updated"
          message={`${uiState.successMessage} Redirecting you to Sign In...`}
        />
      )}

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Input
          label="Registered Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
          value={email}
          error={fieldErrors.email}
          disabled={uiState.isLoading || uiState.isSuccess}
          onChange={(e) => {
            setEmail(e.target.value)
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
            if (uiState.errorMessage) clearMessages()
          }}
          required
        />

        <Input
          label="New Password"
          type="password"
          name="newPassword"
          autoComplete="new-password"
          placeholder="Enter new password"
          hint="Minimum 8 characters required"
          leftIcon={<Lock className="h-4 w-4" />}
          passwordToggle
          value={newPassword}
          error={fieldErrors.newPassword}
          disabled={uiState.isLoading || uiState.isSuccess}
          onChange={(e) => {
            setNewPassword(e.target.value)
            if (fieldErrors.newPassword) {
              setFieldErrors((prev) => ({ ...prev, newPassword: undefined }))
            }
            if (uiState.errorMessage) clearMessages()
          }}
          required
        />

        <Input
          label="Confirm New Password"
          type="password"
          name="confirmNewPassword"
          autoComplete="new-password"
          placeholder="Re-enter new password"
          leftIcon={<Lock className="h-4 w-4" />}
          passwordToggle
          value={confirmPassword}
          error={fieldErrors.confirmPassword}
          disabled={uiState.isLoading || uiState.isSuccess}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }))
            }
            if (uiState.errorMessage) clearMessages()
          }}
          required
        />

        <Button
          type="submit"
          variant="primary"
          pill
          shimmer
          fullWidth
          size="lg"
          loading={uiState.isLoading}
          disabled={uiState.isSuccess}
          leftIcon={<KeyRound className="h-4 w-4" />}
        >
          {uiState.isLoading ? 'Updating Password...' : 'Update Password'}
        </Button>
      </form>

      <div className="border-t border-[var(--dw-border)] pt-4 text-center text-xs text-[var(--dw-text-secondary)]">
        Remembered your password?{' '}
        <Link to={ROUTES.LOGIN} className="font-bold text-[var(--dw-brand-primary)] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </Card>
  )
}

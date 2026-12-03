import { useState, type FormEvent } from 'react'
import { Lock, Mail, User, UserPlus } from 'lucide-react'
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

interface SignUpErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export function SignUpPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { uiState, register, clearError } = useAuthViewModel()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<SignUpErrors>({})

  const validateFields = (): boolean => {
    const nextErrors: SignUpErrors = {}
    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      nextErrors.fullName = 'Please enter your full name.'
    } else if (trimmedName.length > 100) {
      nextErrors.fullName = 'Full name must be 100 characters or fewer.'
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!isValidEmailAddress(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Please create a password.'
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (uiState.isLoading) return
    if (!validateFields()) return

    const ok = await register(fullName, email, password, confirmPassword)
    if (!ok) return

    toast.success('Account created', 'Next: complete your 2-step clinical health profile.')
    navigate(ROUTES.SETUP_PROFILE, { replace: true })
  }

  return (
    <Card padding="lg" className="dw-animate-pop-in space-y-6">
      <div className="space-y-2">
        <Badge tone="brand" dot>
          Patient Onboarding · Registration
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--dw-text-primary)]">
          Create your account
        </h1>
        <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
          Register once to sync glucose, meals, medications, and AI wellness guidance across web and
          mobile.
        </p>
      </div>

      {uiState.errorMessage && (
        <AuthAlert tone="error" message={uiState.errorMessage} onDismiss={clearError} />
      )}

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Input
          label="Full Name"
          type="text"
          name="fullName"
          autoComplete="name"
          placeholder="Enter your full name"
          leftIcon={<User className="h-4 w-4" />}
          value={fullName}
          error={fieldErrors.fullName}
          disabled={uiState.isLoading}
          onChange={(e) => {
            setFullName(e.target.value)
            if (fieldErrors.fullName) setFieldErrors((prev) => ({ ...prev, fullName: undefined }))
            if (uiState.errorMessage) clearError()
          }}
          required
        />

        <Input
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
          value={email}
          error={fieldErrors.email}
          disabled={uiState.isLoading}
          onChange={(e) => {
            setEmail(e.target.value)
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
            if (uiState.errorMessage) clearError()
          }}
          required
        />

        <Input
          label="Password"
          type="password"
          name="newPassword"
          autoComplete="new-password"
          placeholder="Create a password"
          hint="Minimum 8 characters required"
          leftIcon={<Lock className="h-4 w-4" />}
          passwordToggle
          value={password}
          error={fieldErrors.password}
          disabled={uiState.isLoading}
          onChange={(e) => {
            setPassword(e.target.value)
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }))
            if (uiState.errorMessage) clearError()
          }}
          required
        />

        <Input
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          passwordToggle
          value={confirmPassword}
          error={fieldErrors.confirmPassword}
          disabled={uiState.isLoading}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }))
            }
            if (uiState.errorMessage) clearError()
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
          leftIcon={<UserPlus className="h-4 w-4" />}
        >
          {uiState.isLoading ? 'Creating Account...' : 'Create Patient Account'}
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-[var(--dw-text-muted)]">
          By creating an account, you agree to our{' '}
          <Link to={ROUTES.PUBLIC_TERMS} className="text-[var(--dw-brand-primary)] hover:underline">
            Terms of Use
          </Link>{' '}
          and{' '}
          <Link to={ROUTES.PUBLIC_PRIVACY} className="text-[var(--dw-brand-primary)] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <div className="border-t border-[var(--dw-border)] pt-4 text-center text-xs text-[var(--dw-text-secondary)]">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="font-bold text-[var(--dw-brand-primary)] hover:underline">
          Log In
        </Link>
      </div>
    </Card>
  )
}

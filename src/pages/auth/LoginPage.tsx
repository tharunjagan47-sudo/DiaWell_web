import { useState, type FormEvent } from 'react'
import { ArrowRight, Compass, Lock, Mail, ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { IosInstallPrompt } from '@/components/pwa/IosInstallPrompt'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useAuthViewModel } from '@/viewmodels/useAuthViewModel'
import { isValidEmailAddress } from '@/viewmodels/viewModelUtils'

interface LocationState {
  from?: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const { expiredReason, clearExpiredReason } = useAuth()
  const { uiState, login, clearError } = useAuthViewModel()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})

  const activeAlert = uiState.errorMessage ?? expiredReason

  const validateFields = (): boolean => {
    const nextErrors: { email?: string; password?: string } = {}
    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your registered email address.'
    } else if (!isValidEmailAddress(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!trimmedPassword) {
      nextErrors.password = 'Please enter your password.'
    }

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (uiState.isLoading) return

    clearExpiredReason()
    if (!validateFields()) return

    const ok = await login(email, password)
    if (!ok) return

    toast.success('Signed in to DiaWell', 'Your patient profile and clinical session are active.')

    const from = (location.state as LocationState | null)?.from
    if (from && from.startsWith('/app')) {
      navigate(from, { replace: true })
    } else {
      navigate(ROUTES.HOME, { replace: true })
    }
  }

  return (
    <Card padding="lg" className="dw-animate-pop-in space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="brand" dot>
            Patient Portal · Sign In
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--dw-text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--dw-success)]" />
            Encrypted Session
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--dw-text-primary)]">
          Welcome back
        </h1>
        <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
          Sign in with your existing DiaWell account credentials used on Android or web.
        </p>
      </div>

      {activeAlert && (
        <AuthAlert
          tone="error"
          title="Authentication Notice"
          message={activeAlert}
          onDismiss={() => {
            clearError()
            clearExpiredReason()
          }}
        />
      )}

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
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
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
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

        <div className="flex items-center justify-between text-xs">
          <Link
            to={ROUTES.ONBOARDING}
            className="inline-flex items-center gap-1 text-[var(--dw-text-muted)] hover:text-[var(--dw-brand-primary)] transition-colors"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Overview tour</span>
          </Link>
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="font-semibold text-[var(--dw-brand-primary)] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          pill
          shimmer
          fullWidth
          size="lg"
          loading={uiState.isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          {uiState.isLoading ? 'Logging in...' : 'Sign In to DiaWell'}
        </Button>

        <IosInstallPrompt fullWidth />
      </form>

      <div className="border-t border-[var(--dw-border)] pt-4 text-center text-xs text-[var(--dw-text-secondary)]">
        New to DiaWell?{' '}
        <Link to={ROUTES.SIGNUP} className="font-bold text-[var(--dw-brand-primary)] hover:underline">
          Create Account
        </Link>
      </div>
    </Card>
  )
}

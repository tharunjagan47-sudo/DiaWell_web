import { useState, type FormEvent } from 'react'
import { Lock, LogOut, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { DiaWellLogo } from '@/components/brand/DiaWellLogo'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { sessionManager } from '@/data/local/sessionManager'
import { authRepository } from '@/data/repository/authRepository'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'

export function AppLockPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { session, setAppLocked, logoutLocal } = useAuth()

  const [pinInput, setPinInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmSignOutOpen, setConfirmSignOutOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault()
    const trimmedPin = pinInput.trim()
    const savedPin = sessionManager.getAppLockPin()

    if (!trimmedPin || !/^\d{4,6}$/.test(trimmedPin)) {
      setError('Enter your 4 to 6 digit security PIN.')
      return
    }

    if (!savedPin) {
      sessionManager.setAppLockPin(trimmedPin)
      sessionManager.setAppLockEnabled(true)
      setAppLocked(false)
      toast.success('Security PIN configured', 'Workspace unlocked.')
      navigate(ROUTES.HOME, { replace: true })
      return
    }

    if (trimmedPin !== savedPin) {
      setError('Incorrect security PIN. Please try again.')
      setPinInput('')
      return
    }

    setError(null)
    setAppLocked(false)
    toast.success('Workspace unlocked', 'Returned to your DiaWell clinical session.')
    navigate(ROUTES.HOME, { replace: true })
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await authRepository.logout(true)
    } finally {
      sessionManager.setAppLockEnabled(false)
      logoutLocal()
      setSigningOut(false)
      setConfirmSignOutOpen(false)
      toast.info('Signed out', 'Log in with your email and password to resume.')
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }

  return (
    <>
      <Card padding="lg" className="dw-animate-pop-in space-y-6 text-center">
        <div className="mx-auto flex flex-col items-center space-y-3">
          <DiaWellLogo size="md" showWordmark={false} />
          <Badge tone="warning" dot>
            Security Gate · App Lock
          </Badge>
          <h1 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            DiaWell Session Locked
          </h1>
          <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
            {session?.fullName
              ? `Protected workspace for ${session.fullName}. Enter your security PIN to continue.`
              : 'Enter your security PIN to unlock your clinical workspace.'}
          </p>
        </div>

        {error && (
          <AuthAlert
            tone="error"
            message={error}
            onDismiss={() => setError(null)}
            className="text-left"
          />
        )}

        <form className="space-y-4 text-left" onSubmit={handleUnlock} noValidate>
          <Input
            label="Security PIN"
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Enter 4–6 digit PIN"
            maxLength={6}
            leftIcon={<Lock className="h-4 w-4" />}
            value={pinInput}
            onChange={(e) => {
              const numericOnly = e.target.value.replace(/\D/g, '')
              setPinInput(numericOnly)
              if (error) setError(null)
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
            leftIcon={<ShieldCheck className="h-4 w-4" />}
          >
            Unlock Workspace
          </Button>
        </form>

        <div className="border-t border-[var(--dw-border)] pt-4">
          <button
            type="button"
            onClick={() => setConfirmSignOutOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dw-text-secondary)] hover:text-[var(--dw-brand-primary)] cursor-pointer transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Forgot PIN? Sign Out &amp; Switch Account</span>
          </button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmSignOutOpen}
        onClose={() => setConfirmSignOutOpen(false)}
        onConfirm={handleSignOut}
        title="Sign out to reset App Lock?"
        description="Signing out clears the local lock state and returns you to Sign In using your email and password."
        confirmLabel="Sign Out"
        cancelLabel="Stay Locked"
        tone="brand"
        icon={<LogOut className="h-6 w-6" />}
        loading={signingOut}
      />
    </>
  )
}

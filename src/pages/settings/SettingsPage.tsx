import { useState } from 'react'
import {
  Bell,
  ChevronRight,
  FileText,
  HelpCircle,
  KeyRound,
  LogOut,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserCog,
  Utensils,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { authRepository } from '@/data/repository/authRepository'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/routeCatalog'
import { useSettingsViewModel } from '@/viewmodels/useSettingsViewModel'

const SETTINGS_LINKS = [
  { label: 'Edit Profile & Photo', to: ROUTES.SETTINGS_PROFILE, icon: UserCog },
  { label: 'Food & Dietary Preferences', to: ROUTES.SETTINGS_FOOD_PREFS, icon: Utensils },
  { label: 'Health & Exercise Preferences', to: ROUTES.SETTINGS_HEALTH_PREFS, icon: SlidersHorizontal },
  { label: 'Notification Preferences', to: ROUTES.SETTINGS_NOTIF_PREFS, icon: Bell },
  { label: 'Privacy & Security', to: ROUTES.SETTINGS_SECURITY, icon: Shield },
  { label: 'Change Password', to: ROUTES.SETTINGS_CHANGE_PASSWORD, icon: KeyRound },
  { label: 'Help & Support', to: ROUTES.SETTINGS_HELP, icon: HelpCircle },
  { label: 'Privacy Policy', to: ROUTES.SETTINGS_PRIVACY, icon: FileText },
  { label: 'Terms of Use', to: ROUTES.SETTINGS_TERMS, icon: FileText },
]

export function SettingsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { session, logoutLocal } = useAuth()
  const { accountState, resetUserLogs } = useSettingsViewModel({ autoLoad: false })
  const [resetOpen, setResetOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const handleResetLogs = async () => {
    const ok = await resetUserLogs()
    setResetOpen(false)
    if (ok) {
      toast.success('Health logs cleared', 'Your glucose, meal, medication, and activity logs were reset.')
    } else if (accountState.errorMessage) {
      toast.error('Reset failed', accountState.errorMessage)
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await authRepository.logout(true)
    } finally {
      setLoggingOut(false)
      setLogoutOpen(false)
      logoutLocal()
      toast.success('Signed out', 'Your DiaWell clinical records remain safely stored.')
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }

  return (
    <div className="dw-animate-pop-in mx-auto max-w-3xl space-y-6">
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar
              name={session?.fullName ?? 'Patient'}
              src={session?.profilePhotoUrl}
              size="lg"
              status="online"
            />
            <div>
              <h2 className="text-lg font-bold text-[var(--dw-text-primary)]">
                {session?.fullName || 'Patient'}
              </h2>
              <p className="text-xs text-[var(--dw-text-secondary)]">{session?.email}</p>
              <div className="mt-1">
                <Badge tone="brand">{session?.diabetesType || 'Patient Account'}</Badge>
              </div>
            </div>
          </div>

          <Link to={ROUTES.SETTINGS_PROFILE}>
            <Button variant="soft" size="sm">
              Edit Profile
            </Button>
          </Link>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Account &amp; Care Settings" />
        <CardBody className="divide-y divide-[var(--dw-border)]">
          {SETTINGS_LINKS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between py-3 text-sm font-medium text-[var(--dw-text-primary)] hover:text-[var(--dw-brand-primary)] transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="h-4 w-4 text-[var(--dw-text-muted)]" />
                  <span>{item.label}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[var(--dw-text-muted)]" />
              </Link>
            )
          })}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Session &amp; Account Actions" />
        <CardBody className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => setResetOpen(true)}
            >
              Reset Health Logs
            </Button>
            <Link to={ROUTES.SETTINGS_DELETE_ACCOUNT}>
              <Button variant="danger" size="sm" leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                Delete Account
              </Button>
            </Link>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<LogOut className="h-3.5 w-3.5" />}
            onClick={() => setLogoutOpen(true)}
          >
            Log Out
          </Button>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetLogs}
        title="Reset all health logs?"
        description="This permanently clears your glucose, food, medication, and activity logs while keeping your account active."
        confirmLabel="Reset Logs"
        cancelLabel="Cancel"
        tone="danger"
        loading={accountState.isProcessing}
      />

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        title="Sign out of DiaWell?"
        description="Your saved health records will stay safe. You can sign back in whenever you are ready."
        confirmLabel="Log Out"
        cancelLabel="Stay Signed In"
        tone="brand"
        icon={<LogOut className="h-6 w-6" />}
        loading={loggingOut}
      />
    </div>
  )
}

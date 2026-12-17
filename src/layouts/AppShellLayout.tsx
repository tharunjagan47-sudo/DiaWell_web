import { Suspense, useEffect, useState } from 'react'
import { Lock, LogOut } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DivaFloatingButton } from '@/components/assistant/DivaFloatingButton'
import { DivaVoiceOverlay } from '@/components/assistant/DivaVoiceOverlay'
import { MobileBottomDock } from '@/components/navigation/MobileBottomDock'
import { Navbar } from '@/components/navigation/Navbar'
import { QuickJumpDialog } from '@/components/navigation/QuickJumpDialog'
import { Sidebar } from '@/components/navigation/Sidebar'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { sessionManager } from '@/data/local/sessionManager'
import { authRepository } from '@/data/repository/authRepository'
import { useAuth } from '@/hooks/useAuth'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

export function AppShellLayout() {
  const isDesktop = useMediaQuery('(min-width: 1024px)', true)
  const [desktopCollapsed, setDesktopCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [quickJumpOpen, setQuickJumpOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const [pinDialogOpen, setPinDialogOpen] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)

  const navigate = useNavigate()
  const { logoutLocal, setAppLocked } = useAuth()
  const toast = useToast()

  // Tablet viewports (768px - 1023px) use compact rail automatically; Desktop (>= 1024px) respects user toggle
  const effectiveCollapsed = !isDesktop || desktopCollapsed

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setQuickJumpOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleConfirmLogout = async () => {
    setLoggingOut(true)
    try {
      await authRepository.logout(true)
    } finally {
      setLoggingOut(false)
      setLogoutDialogOpen(false)
      logoutLocal()
      toast.success('Signed out', 'Your DiaWell clinical records remain safely stored.')
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }

  const handleRequestLock = () => {
    const existingPin = sessionManager.getAppLockPin()
    if (!existingPin) {
      setNewPin('')
      setPinError(null)
      setPinDialogOpen(true)
      return
    }
    sessionManager.setAppLockEnabled(true)
    setAppLocked(true)
    toast.info('Session locked', 'Enter your security PIN to resume the DiaWell workspace.')
    navigate(ROUTES.APP_LOCK)
  }

  const handleSavePinAndLock = () => {
    const trimmed = newPin.trim()
    if (!/^\d{4,6}$/.test(trimmed)) {
      setPinError('Enter a 4 to 6 digit numeric PIN.')
      return
    }
    sessionManager.setAppLockPin(trimmed)
    sessionManager.setAppLockEnabled(true)
    setPinDialogOpen(false)
    setAppLocked(true)
    toast.success('Security PIN saved', 'Workspace locked.')
    navigate(ROUTES.APP_LOCK)
  }

  return (
    <div className="relative z-10 min-h-screen overflow-x-hidden text-[var(--dw-text-primary)] print:min-h-0 print:overflow-visible print:bg-white print:text-slate-900">

      <Sidebar
        collapsed={effectiveCollapsed}
        onToggleCollapse={() => setDesktopCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onRequestLogout={() => setLogoutDialogOpen(true)}
        onRequestLock={handleRequestLock}
      />

      <div
        className={cn(
          'relative z-10 flex min-h-screen flex-col transition-[padding] duration-200 print:min-h-0 print:pl-0',
          effectiveCollapsed ? 'md:pl-[76px]' : 'md:pl-[260px]',
        )}
      >
        <Navbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenQuickCommand={() => setQuickJumpOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-10 lg:px-8 print:max-w-none print:px-0 print:py-0">
          <Suspense fallback={<SkeletonStatGrid count={4} />}>
            <div key={useLocation().pathname} className="dw-page-enter">
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>

      <MobileBottomDock />

      <DivaFloatingButton />
      <DivaVoiceOverlay />

      <QuickJumpDialog open={quickJumpOpen} onClose={() => setQuickJumpOpen(false)} />

      <ConfirmDialog
        open={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Sign out of DiaWell?"
        description="Your saved health records will stay safe. You can sign back in whenever you are ready."
        confirmLabel="Log Out"
        cancelLabel="Stay Signed In"
        tone="brand"
        icon={<LogOut className="h-6 w-6" />}
        loading={loggingOut}
      />

      <Dialog
        open={pinDialogOpen}
        onClose={() => setPinDialogOpen(false)}
        title="Set Workspace Security PIN"
        description="Choose a 4 to 6 digit numeric PIN to protect your DiaWell session when locked."
        icon={<Lock className="h-5 w-5" />}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPinDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" shimmer onClick={handleSavePinAndLock}>
              Save PIN &amp; Lock
            </Button>
          </>
        }
      >
        <Input
          label="Security PIN"
          type="password"
          inputMode="numeric"
          placeholder="4–6 digits"
          maxLength={6}
          error={pinError ?? undefined}
          value={newPin}
          onChange={(e) => {
            setNewPin(e.target.value.replace(/\D/g, ''))
            if (pinError) setPinError(null)
          }}
        />
      </Dialog>
    </div>
  )
}

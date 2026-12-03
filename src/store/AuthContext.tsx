import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import { AuthContext, type AuthContextValue } from '@/store/authContextObject'
import type { AuthAccessState, UserSession } from '@/types/api'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(() => sessionManager.getUserSession())
  const [isAppLocked, setIsAppLocked] = useState<boolean>(
    () =>
      sessionManager.isLoggedIn() &&
      sessionManager.isAppLockEnabled() &&
      !sessionManager.isAppUnlocked(),
  )
  const [expiredReason, setExpiredReason] = useState<string | null>(() =>
    sessionManager.consumeSessionExpiredReason(),
  )

  useEffect(() => {
    return sessionManager.subscribe((event) => {
      setSession(event.session)
      if (event.type === 'updated') {
        setExpiredReason(null)
        setIsAppLocked(sessionManager.isAppLockEnabled() && !sessionManager.isAppUnlocked())
      }
      if (event.type === 'expired' || event.type === 'cleared') {
        setIsAppLocked(false)
        if (event.type === 'expired' && event.reason) {
          setExpiredReason(event.reason)
          sessionManager.consumeSessionExpiredReason()
        } else {
          setExpiredReason(null)
        }
      }
    })
  }, [])

  const clearExpiredReason = useCallback(() => {
    setExpiredReason(null)
    sessionManager.consumeSessionExpiredReason()
  }, [])

  const setUserSession = useCallback((next: UserSession) => {
    sessionManager.setAppUnlocked(true)
    sessionManager.saveUserSession(next)
    setSession(next)
    setIsAppLocked(false)
    setExpiredReason(null)
  }, [])

  const setAppLocked = useCallback((locked: boolean) => {
    sessionManager.setAppUnlocked(!locked)
    setIsAppLocked(locked)
  }, [])

  const logoutLocal = useCallback(() => {
    sessionManager.clearSession(null)
    setSession(null)
    setIsAppLocked(false)
    setExpiredReason(null)
  }, [])

  const accessState: AuthAccessState = useMemo(() => {
    if (!session || session.userId <= 0) return 'guest'
    if (isAppLocked) return 'locked'
    if (session.isProfileCompleted === false) return 'onboarding_profile'
    return 'authenticated'
  }, [session, isAppLocked])

  const role = useMemo(() => {
    return session && session.userId > 0 ? (session.role ?? 'patient') : null
  }, [session])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      role,
      accessState,
      isAuthenticated: accessState !== 'guest',
      isAppLocked: accessState === 'locked',
      expiredReason,
      clearExpiredReason,
      setAppLocked,
      setUserSession,
      logoutLocal,
    }),
    [
      session,
      role,
      accessState,
      expiredReason,
      clearExpiredReason,
      setAppLocked,
      setUserSession,
      logoutLocal,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

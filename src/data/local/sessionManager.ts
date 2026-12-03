import type { UserSession } from '@/types/api'

const SESSION_KEY = 'diawell_web_session'
const EXPIRED_REASON_KEY = 'diawell_web_expired_reason'
const ONBOARDING_DONE_KEY = 'diawell_web_onboarding_completed'
const APP_LOCK_ENABLED_KEY = 'diawell_web_app_lock_enabled'
const APP_LOCK_PIN_KEY = 'diawell_web_app_lock_pin'
const APP_UNLOCKED_KEY = 'diawell_web_app_unlocked'
const LAST_ACTIVE_KEY = 'diawell_web_last_active'

export type SessionListener = (event: {
  type: 'updated' | 'expired' | 'cleared'
  session: UserSession | null
  reason?: string
}) => void

const listeners = new Set<SessionListener>()

function notifyListeners(event: Parameters<SessionListener>[0]): void {
  listeners.forEach((listener) => {
    try {
      listener(event)
    } catch {
      // Ignore subscriber errors
    }
  })
}

function normalizeStoredSession(raw: unknown): UserSession | null {
  if (!raw || typeof raw !== 'object') return null
  const candidate = raw as Partial<UserSession>
  if (typeof candidate.userId !== 'number' || candidate.userId <= 0) {
    return null
  }
  return {
    role: 'patient',
    ...candidate,
    userId: candidate.userId,
    fullName: typeof candidate.fullName === 'string' ? candidate.fullName : '',
    email: typeof candidate.email === 'string' ? candidate.email : '',
  }
}

export const sessionManager = {
  subscribe(listener: SessionListener): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  getUserSession(): UserSession | null {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY)
      if (!raw) return null
      return normalizeStoredSession(JSON.parse(raw))
    } catch {
      return null
    }
  },

  getUserId(): number | null {
    return this.getUserSession()?.userId ?? null
  },

  isLoggedIn(): boolean {
    return this.getUserSession() !== null
  },

  saveUserSession(session: UserSession): void {
    const normalized: UserSession = {
      role: 'patient',
      ...session,
    }
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(normalized))
      window.localStorage.setItem(ONBOARDING_DONE_KEY, 'true')
      window.localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()))
      window.localStorage.removeItem(EXPIRED_REASON_KEY)
    } catch {
      // Ignore storage quota errors
    }
    notifyListeners({ type: 'updated', session: normalized })
  },

  patchUserSession(partial: Partial<UserSession>): void {
    const current = this.getUserSession()
    if (!current) return
    const next: UserSession = {
      ...current,
      ...partial,
      userId: current.userId,
    }
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
    notifyListeners({ type: 'updated', session: next })
  },

  updateLastActiveTime(): void {
    if (!this.isLoggedIn()) return
    try {
      window.localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()))
    } catch {
      // Ignore storage errors
    }
  },

  clearSession(reason?: string | null): void {
    const wasLoggedIn = this.isLoggedIn()
    try {
      window.localStorage.removeItem(SESSION_KEY)
      window.localStorage.removeItem(LAST_ACTIVE_KEY)
      window.sessionStorage.removeItem(APP_UNLOCKED_KEY)
      if (reason && reason.trim()) {
        window.localStorage.setItem(EXPIRED_REASON_KEY, reason.trim())
      } else {
        window.localStorage.removeItem(EXPIRED_REASON_KEY)
      }
    } catch {
      // Ignore storage errors
    }

    if (reason && wasLoggedIn) {
      notifyListeners({ type: 'expired', session: null, reason })
    } else {
      notifyListeners({ type: 'cleared', session: null })
    }
  },

  consumeSessionExpiredReason(): string | null {
    try {
      const reason = window.localStorage.getItem(EXPIRED_REASON_KEY)
      if (reason) {
        window.localStorage.removeItem(EXPIRED_REASON_KEY)
      }
      return reason
    } catch {
      return null
    }
  },

  hasCompletedOnboarding(): boolean {
    try {
      return window.localStorage.getItem(ONBOARDING_DONE_KEY) === 'true'
    } catch {
      return false
    }
  },

  setOnboardingCompleted(): void {
    try {
      window.localStorage.setItem(ONBOARDING_DONE_KEY, 'true')
    } catch {
      // Ignore storage errors
    }
  },

  isAppLockEnabled(): boolean {
    try {
      return window.localStorage.getItem(APP_LOCK_ENABLED_KEY) === 'true'
    } catch {
      return false
    }
  },

  setAppLockEnabled(enabled: boolean): void {
    try {
      window.localStorage.setItem(APP_LOCK_ENABLED_KEY, enabled ? 'true' : 'false')
    } catch {
      // Ignore storage errors
    }
  },

  getAppLockPin(): string | null {
    try {
      return window.localStorage.getItem(APP_LOCK_PIN_KEY)
    } catch {
      return null
    }
  },

  setAppLockPin(pin: string): void {
    try {
      window.localStorage.setItem(APP_LOCK_PIN_KEY, pin)
    } catch {
      // Ignore storage errors
    }
  },

  isAppUnlocked(): boolean {
    try {
      return window.sessionStorage.getItem(APP_UNLOCKED_KEY) === 'true'
    } catch {
      return false
    }
  },

  setAppUnlocked(unlocked: boolean): void {
    try {
      window.sessionStorage.setItem(APP_UNLOCKED_KEY, unlocked ? 'true' : 'false')
    } catch {
      // Ignore storage errors
    }
  },
}

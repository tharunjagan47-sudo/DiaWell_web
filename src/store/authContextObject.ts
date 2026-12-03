import { createContext } from 'react'
import type { AuthAccessState, UserRole, UserSession } from '@/types/api'

export interface AuthContextValue {
  session: UserSession | null
  role: UserRole | null
  accessState: AuthAccessState
  isAuthenticated: boolean
  isAppLocked: boolean
  expiredReason: string | null
  clearExpiredReason: () => void
  setAppLocked: (locked: boolean) => void
  setUserSession: (next: UserSession) => void
  logoutLocal: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

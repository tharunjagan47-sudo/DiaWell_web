import { sessionManager } from '@/data/local/sessionManager'
import type { UserSession } from '@/types/api'

export function loadStoredSession(): UserSession | null {
  return sessionManager.getUserSession()
}

export function saveStoredSession(session: UserSession): void {
  sessionManager.saveUserSession(session)
}

export function clearStoredSession(reason?: string | null): void {
  sessionManager.clearSession(reason)
}

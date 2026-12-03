import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/routes/routeCatalog'
import type { AuthAccessState, UserRole } from '@/types/api'

export interface RouteGuardProps {
  allowedStates: AuthAccessState[]
  allowedRoles?: UserRole[]
}

const DEFAULT_HOME_BY_STATE: Record<AuthAccessState, string> = {
  guest: ROUTES.LOGIN,
  onboarding_profile: ROUTES.SETUP_PROFILE,
  locked: ROUTES.APP_LOCK,
  authenticated: ROUTES.HOME,
}

const ROLE_LANDING_MAP: Record<UserRole, string> = {
  patient: ROUTES.HOME,
}

export function RouteGuard({ allowedStates, allowedRoles }: RouteGuardProps) {
  const { accessState, role } = useAuth()
  const location = useLocation()

  if (!allowedStates.includes(accessState)) {
    return (
      <Navigate
        to={DEFAULT_HOME_BY_STATE[accessState]}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (
    accessState !== 'guest' &&
    allowedRoles &&
    allowedRoles.length > 0 &&
    (!role || !allowedRoles.includes(role))
  ) {
    const fallback = role ? ROLE_LANDING_MAP[role] : ROUTES.LOGIN
    return <Navigate to={fallback} replace />
  }

  return <Outlet />
}

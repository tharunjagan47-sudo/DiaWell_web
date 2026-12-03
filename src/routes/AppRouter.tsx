import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { sessionManager } from '@/data/local/sessionManager'
import { useAuth } from '@/hooks/useAuth'
import { AppShellLayout } from '@/layouts/AppShellLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { OnboardingLayout } from '@/layouts/OnboardingLayout'
import { AppLockPage } from '@/pages/auth/AppLockPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { HealthPreferencesSetupPage } from '@/pages/auth/HealthPreferencesSetupPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { OnboardingPage } from '@/pages/auth/OnboardingPage'
import { ProfileSetupPage } from '@/pages/auth/ProfileSetupPage'
import { SignUpPage } from '@/pages/auth/SignUpPage'
import { HomeBlueprintPage, ScreenBlueprintPage } from '@/pages/BlueprintPage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { ChangePasswordPage } from '@/pages/settings/ChangePasswordPage'
import { ROUTES } from '@/routes/routeCatalog'
import { RouteGuard } from '@/routes/RouteGuard'

function RootEntryRedirect() {
  const { accessState } = useAuth()

  if (accessState === 'authenticated') {
    return <Navigate to={ROUTES.HOME} replace />
  }
  if (accessState === 'locked') {
    return <Navigate to={ROUTES.APP_LOCK} replace />
  }
  if (accessState === 'onboarding_profile') {
    return <Navigate to={ROUTES.SETUP_PROFILE} replace />
  }

  return (
    <Navigate
      to={sessionManager.hasCompletedOnboarding() ? ROUTES.LOGIN : ROUTES.ONBOARDING}
      replace
    />
  )
}

function DesignSystemHost() {
  const { accessState } = useAuth()
  return accessState === 'authenticated' ? <AppShellLayout /> : <MainLayout />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Role & Auth-State Entry Redirect */}
        <Route path={ROUTES.ROOT} element={<RootEntryRedirect />} />

        {/* Design System Showcase */}
        <Route element={<DesignSystemHost />}>
          <Route path={ROUTES.DESIGN_SYSTEM} element={<DesignSystemPage />} />
        </Route>

        {/* Public Guest Auth Routes */}
        <Route element={<RouteGuard allowedStates={['guest']} />}>
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.SIGNUP} element={<SignUpPage />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          </Route>

          <Route element={<OnboardingLayout />}>
            <Route path={ROUTES.ONBOARDING} element={<OnboardingPage />} />
          </Route>
        </Route>

        {/* Public Legal Documents */}
        <Route element={<MainLayout />}>
          <Route path={ROUTES.PUBLIC_PRIVACY} element={<ScreenBlueprintPage />} />
          <Route path={ROUTES.PUBLIC_TERMS} element={<ScreenBlueprintPage />} />
        </Route>

        {/* Authenticated Profile Setup Routes (Role: Patient) */}
        <Route
          element={
            <RouteGuard
              allowedStates={['onboarding_profile', 'authenticated']}
              allowedRoles={['patient']}
            />
          }
        >
          <Route element={<OnboardingLayout />}>
            <Route path={ROUTES.SETUP_PROFILE} element={<ProfileSetupPage />} />
            <Route path={ROUTES.SETUP_HEALTH_PREFS} element={<HealthPreferencesSetupPage />} />
          </Route>
        </Route>

        {/* App Lock Security Gate (Role: Patient) */}
        <Route element={<RouteGuard allowedStates={['locked']} allowedRoles={['patient']} />}>
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.APP_LOCK} element={<AppLockPage />} />
          </Route>
        </Route>

        {/* Authenticated Patient Workspace (/app/*, Role: Patient) */}
        <Route element={<RouteGuard allowedStates={['authenticated']} allowedRoles={['patient']} />}>
          <Route path={ROUTES.APP_ROOT} element={<AppShellLayout />}>
            <Route index element={<Navigate to={ROUTES.HOME} replace />} />
            <Route path="home" element={<HomeBlueprintPage />} />

            {/* Glucose Management */}
            <Route path="glucose/history" element={<ScreenBlueprintPage />} />
            <Route path="glucose/log" element={<ScreenBlueprintPage />} />
            <Route path="glucose/reading/:readingId" element={<ScreenBlueprintPage />} />

            {/* Diet & Nutrition + Snap Food */}
            <Route path="diet" element={<ScreenBlueprintPage />} />
            <Route path="diet/explore" element={<ScreenBlueprintPage />} />
            <Route path="diet/food/:foodId" element={<ScreenBlueprintPage />} />
            <Route path="diet/log" element={<ScreenBlueprintPage />} />
            <Route path="diet/summary" element={<ScreenBlueprintPage />} />

            {/* Dr. JARVIS AI Companion */}
            <Route path="assistant" element={<ScreenBlueprintPage />} />

            {/* Medications */}
            <Route path="medications" element={<ScreenBlueprintPage />} />
            <Route path="medications/search" element={<ScreenBlueprintPage />} />
            <Route path="medications/add" element={<ScreenBlueprintPage />} />
            <Route path="medications/reminder/:medId" element={<ScreenBlueprintPage />} />

            {/* Activity & Fitness */}
            <Route path="activity" element={<ScreenBlueprintPage />} />
            <Route path="activity/walking" element={<ScreenBlueprintPage />} />
            <Route path="activity/running" element={<ScreenBlueprintPage />} />
            <Route path="activity/cycling" element={<ScreenBlueprintPage />} />
            <Route path="activity/history" element={<ScreenBlueprintPage />} />

            {/* Reports & Export */}
            <Route path="reports" element={<ScreenBlueprintPage />} />
            <Route path="reports/export" element={<ScreenBlueprintPage />} />
            <Route path="reports/export/viewer" element={<ScreenBlueprintPage />} />

            {/* Notifications */}
            <Route path="notifications" element={<ScreenBlueprintPage />} />

            {/* Settings & Preferences */}
            <Route path="settings" element={<ScreenBlueprintPage />} />
            <Route path="settings/profile" element={<ScreenBlueprintPage />} />
            <Route path="settings/food-preferences" element={<ScreenBlueprintPage />} />
            <Route path="settings/health-preferences" element={<ScreenBlueprintPage />} />
            <Route path="settings/notifications" element={<ScreenBlueprintPage />} />
            <Route path="settings/security" element={<ScreenBlueprintPage />} />
            <Route path="settings/change-password" element={<ChangePasswordPage />} />
            <Route path="settings/help" element={<ScreenBlueprintPage />} />
            <Route path="settings/privacy-policy" element={<ScreenBlueprintPage />} />
            <Route path="settings/terms" element={<ScreenBlueprintPage />} />
            <Route path="settings/delete-account" element={<ScreenBlueprintPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={ROUTES.ROOT} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

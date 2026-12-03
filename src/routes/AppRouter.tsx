import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { sessionManager } from '@/data/local/sessionManager'
import { useAuth } from '@/hooks/useAuth'
import { AppShellLayout } from '@/layouts/AppShellLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { OnboardingLayout } from '@/layouts/OnboardingLayout'
import { ActivityHistoryPage } from '@/pages/activity/ActivityHistoryPage'
import { ActivityPage } from '@/pages/activity/ActivityPage'
import { AssistantPage } from '@/pages/assistant/AssistantPage'
import { AppLockPage } from '@/pages/auth/AppLockPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { HealthPreferencesSetupPage } from '@/pages/auth/HealthPreferencesSetupPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { OnboardingPage } from '@/pages/auth/OnboardingPage'
import { ProfileSetupPage } from '@/pages/auth/ProfileSetupPage'
import { SignUpPage } from '@/pages/auth/SignUpPage'
import { PatientDashboardPage } from '@/pages/dashboard/PatientDashboardPage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { DailyDietPlanPage } from '@/pages/diet/DailyDietPlanPage'
import { ExploreFoodPage } from '@/pages/diet/ExploreFoodPage'
import { FoodDetailsPage } from '@/pages/diet/FoodDetailsPage'
import { FoodLogPage } from '@/pages/diet/FoodLogPage'
import { NutritionSummaryPage } from '@/pages/diet/NutritionSummaryPage'
import { GlucoseHistoryPage } from '@/pages/glucose/GlucoseHistoryPage'
import { LogGlucosePage } from '@/pages/glucose/LogGlucosePage'
import { ReadingDetailsPage } from '@/pages/glucose/ReadingDetailsPage'
import { AddMedicationPage } from '@/pages/meds/AddMedicationPage'
import { MedicationDetailPage } from '@/pages/meds/MedicationDetailPage'
import { MedicationsPage } from '@/pages/meds/MedicationsPage'
import { SearchMedicationPage } from '@/pages/meds/SearchMedicationPage'
import { NotificationsPage } from '@/pages/notifications/NotificationsPage'
import { ExportRecordsPage } from '@/pages/reports/ExportRecordsPage'
import { WeeklyReportPage } from '@/pages/reports/WeeklyReportPage'
import { ChangePasswordPage } from '@/pages/settings/ChangePasswordPage'
import { DeleteAccountPage } from '@/pages/settings/DeleteAccountPage'
import { EditProfilePage } from '@/pages/settings/EditProfilePage'
import { FoodPreferencesPage } from '@/pages/settings/FoodPreferencesPage'
import {
  HelpSupportPage,
  PrivacyPolicyPage,
  TermsOfUsePage,
} from '@/pages/settings/LegalAndHelpPages'
import { NotificationPrefsPage } from '@/pages/settings/NotificationPrefsPage'
import { PrivacySecurityPage } from '@/pages/settings/PrivacySecurityPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'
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
          <Route path={ROUTES.PUBLIC_PRIVACY} element={<PrivacyPolicyPage />} />
          <Route path={ROUTES.PUBLIC_TERMS} element={<TermsOfUsePage />} />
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
            <Route path="home" element={<PatientDashboardPage />} />

            {/* Glucose Management */}
            <Route path="glucose/history" element={<GlucoseHistoryPage />} />
            <Route path="glucose/log" element={<LogGlucosePage />} />
            <Route path="glucose/reading/:readingId" element={<ReadingDetailsPage />} />

            {/* Diet & Nutrition + Snap Food */}
            <Route path="diet" element={<DailyDietPlanPage />} />
            <Route path="diet/explore" element={<ExploreFoodPage />} />
            <Route path="diet/food/:foodId" element={<FoodDetailsPage />} />
            <Route path="diet/log" element={<FoodLogPage />} />
            <Route path="diet/summary" element={<NutritionSummaryPage />} />

            {/* Dr. JARVIS AI Companion */}
            <Route path="assistant" element={<AssistantPage />} />

            {/* Medications */}
            <Route path="medications" element={<MedicationsPage />} />
            <Route path="medications/search" element={<SearchMedicationPage />} />
            <Route path="medications/add" element={<AddMedicationPage />} />
            <Route path="medications/reminder/:medId" element={<MedicationDetailPage />} />

            {/* Activity & Fitness */}
            <Route path="activity" element={<ActivityPage />} />
            <Route path="activity/walking" element={<ActivityPage defaultActivity="Walking" />} />
            <Route path="activity/running" element={<ActivityPage defaultActivity="Running" />} />
            <Route path="activity/cycling" element={<ActivityPage defaultActivity="Cycling" />} />
            <Route path="activity/history" element={<ActivityHistoryPage />} />

            {/* Reports & Export */}
            <Route path="reports" element={<WeeklyReportPage />} />
            <Route path="reports/export" element={<ExportRecordsPage />} />
            <Route path="reports/export/viewer" element={<ExportRecordsPage />} />

            {/* Notifications */}
            <Route path="notifications" element={<NotificationsPage />} />

            {/* Settings & Preferences */}
            <Route path="settings" element={<SettingsPage />} />
            <Route path="settings/profile" element={<EditProfilePage />} />
            <Route path="settings/food-preferences" element={<FoodPreferencesPage />} />
            <Route path="settings/health-preferences" element={<HealthPreferencesSetupPage />} />
            <Route path="settings/notifications" element={<NotificationPrefsPage />} />
            <Route path="settings/security" element={<PrivacySecurityPage />} />
            <Route path="settings/change-password" element={<ChangePasswordPage />} />
            <Route path="settings/help" element={<HelpSupportPage />} />
            <Route path="settings/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="settings/terms" element={<TermsOfUsePage />} />
            <Route path="settings/delete-account" element={<DeleteAccountPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={ROUTES.ROOT} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { sessionManager } from '@/data/local/sessionManager'
import { useAuth } from '@/hooks/useAuth'
import { AppShellLayout } from '@/layouts/AppShellLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { OnboardingLayout } from '@/layouts/OnboardingLayout'
import { ROUTES } from '@/routes/routeCatalog'
import { RouteGuard } from '@/routes/RouteGuard'

const ActivityHistoryPage = lazy(() =>
  import('@/pages/activity/ActivityHistoryPage').then((m) => ({ default: m.ActivityHistoryPage })),
)
const ActivityPage = lazy(() =>
  import('@/pages/activity/ActivityPage').then((m) => ({ default: m.ActivityPage })),
)
const AssistantPage = lazy(() =>
  import('@/pages/assistant/AssistantPage').then((m) => ({ default: m.AssistantPage })),
)
const AppLockPage = lazy(() =>
  import('@/pages/auth/AppLockPage').then((m) => ({ default: m.AppLockPage })),
)
const ForgotPasswordPage = lazy(() =>
  import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
)
const HealthPreferencesSetupPage = lazy(() =>
  import('@/pages/auth/HealthPreferencesSetupPage').then((m) => ({
    default: m.HealthPreferencesSetupPage,
  })),
)
const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const OnboardingPage = lazy(() =>
  import('@/pages/auth/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
)
const ProfileSetupPage = lazy(() =>
  import('@/pages/auth/ProfileSetupPage').then((m) => ({ default: m.ProfileSetupPage })),
)
const SignUpPage = lazy(() =>
  import('@/pages/auth/SignUpPage').then((m) => ({ default: m.SignUpPage })),
)
const PatientDashboardPage = lazy(() =>
  import('@/pages/dashboard/PatientDashboardPage').then((m) => ({
    default: m.PatientDashboardPage,
  })),
)
const DesignSystemPage = lazy(() =>
  import('@/pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })),
)
const DailyDietPlanPage = lazy(() =>
  import('@/pages/diet/DailyDietPlanPage').then((m) => ({ default: m.DailyDietPlanPage })),
)
const ExploreFoodPage = lazy(() =>
  import('@/pages/diet/ExploreFoodPage').then((m) => ({ default: m.ExploreFoodPage })),
)
const FoodDetailsPage = lazy(() =>
  import('@/pages/diet/FoodDetailsPage').then((m) => ({ default: m.FoodDetailsPage })),
)
const FoodLogPage = lazy(() =>
  import('@/pages/diet/FoodLogPage').then((m) => ({ default: m.FoodLogPage })),
)
const NutritionSummaryPage = lazy(() =>
  import('@/pages/diet/NutritionSummaryPage').then((m) => ({ default: m.NutritionSummaryPage })),
)
const GlucoseHistoryPage = lazy(() =>
  import('@/pages/glucose/GlucoseHistoryPage').then((m) => ({ default: m.GlucoseHistoryPage })),
)
const LogGlucosePage = lazy(() =>
  import('@/pages/glucose/LogGlucosePage').then((m) => ({ default: m.LogGlucosePage })),
)
const ReadingDetailsPage = lazy(() =>
  import('@/pages/glucose/ReadingDetailsPage').then((m) => ({ default: m.ReadingDetailsPage })),
)
const AddMedicationPage = lazy(() =>
  import('@/pages/meds/AddMedicationPage').then((m) => ({ default: m.AddMedicationPage })),
)
const MedicationDetailPage = lazy(() =>
  import('@/pages/meds/MedicationDetailPage').then((m) => ({ default: m.MedicationDetailPage })),
)
const MedicationsPage = lazy(() =>
  import('@/pages/meds/MedicationsPage').then((m) => ({ default: m.MedicationsPage })),
)
const SearchMedicationPage = lazy(() =>
  import('@/pages/meds/SearchMedicationPage').then((m) => ({ default: m.SearchMedicationPage })),
)
const NotificationsPage = lazy(() =>
  import('@/pages/notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
)
const ExportRecordsPage = lazy(() =>
  import('@/pages/reports/ExportRecordsPage').then((m) => ({ default: m.ExportRecordsPage })),
)
const WeeklyReportPage = lazy(() =>
  import('@/pages/reports/WeeklyReportPage').then((m) => ({ default: m.WeeklyReportPage })),
)
const ChangePasswordPage = lazy(() =>
  import('@/pages/settings/ChangePasswordPage').then((m) => ({ default: m.ChangePasswordPage })),
)
const DeleteAccountPage = lazy(() =>
  import('@/pages/settings/DeleteAccountPage').then((m) => ({ default: m.DeleteAccountPage })),
)
const EditProfilePage = lazy(() =>
  import('@/pages/settings/EditProfilePage').then((m) => ({ default: m.EditProfilePage })),
)
const FoodPreferencesPage = lazy(() =>
  import('@/pages/settings/FoodPreferencesPage').then((m) => ({ default: m.FoodPreferencesPage })),
)
const HelpSupportPage = lazy(() =>
  import('@/pages/settings/LegalAndHelpPages').then((m) => ({ default: m.HelpSupportPage })),
)
const PrivacyPolicyPage = lazy(() =>
  import('@/pages/settings/LegalAndHelpPages').then((m) => ({ default: m.PrivacyPolicyPage })),
)
const TermsOfUsePage = lazy(() =>
  import('@/pages/settings/LegalAndHelpPages').then((m) => ({ default: m.TermsOfUsePage })),
)
const NotificationPrefsPage = lazy(() =>
  import('@/pages/settings/NotificationPrefsPage').then((m) => ({
    default: m.NotificationPrefsPage,
  })),
)
const PrivacySecurityPage = lazy(() =>
  import('@/pages/settings/PrivacySecurityPage').then((m) => ({ default: m.PrivacySecurityPage })),
)
const SettingsPage = lazy(() =>
  import('@/pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)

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
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl p-6">
            <SkeletonStatGrid count={4} />
          </div>
        }
      >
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

              {/* DIVA AI Companion */}
              <Route path="assistant" element={<AssistantPage />} />

              {/* Medications */}
              <Route path="medications" element={<MedicationsPage />} />
              <Route path="medications/search" element={<SearchMedicationPage />} />
              <Route path="medications/add" element={<AddMedicationPage />} />
              <Route path="medications/reminder/:medId" element={<MedicationDetailPage />} />

              {/* Activity & Fitness */}
              <Route path="activity" element={<ActivityPage key="all" />} />
              <Route
                path="activity/walking"
                element={<ActivityPage key="walking" defaultActivity="Walking" />}
              />
              <Route
                path="activity/running"
                element={<ActivityPage key="running" defaultActivity="Running" />}
              />
              <Route
                path="activity/cycling"
                element={<ActivityPage key="cycling" defaultActivity="Cycling" />}
              />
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
      </Suspense>
    </BrowserRouter>
  )
}

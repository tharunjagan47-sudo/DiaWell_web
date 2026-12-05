import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  CalendarClock,
  Droplets,
  FileDown,
  HeartPulse,
  HelpCircle,
  Home,
  Lock,
  Palette,
  Pill,
  Settings,
  Shield,
  SlidersHorizontal,
  UserCog,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import type { AuthAccessState } from '@/types/api'

export const ROUTES = {
  ROOT: '/',
  DESIGN_SYSTEM: '/design-system',

  // Public / Guest Auth & Onboarding
  ONBOARDING: '/onboarding',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  PUBLIC_PRIVACY: '/legal/privacy-policy',
  PUBLIC_TERMS: '/legal/terms-of-use',

  // Authenticated Initial Profile Setup
  SETUP_PROFILE: '/setup/profile',
  SETUP_HEALTH_PREFS: '/setup/health-preferences',

  // App Lock Gate
  APP_LOCK: '/lock',

  // Authenticated Patient Workspace (/app/...)
  APP_ROOT: '/app',
  HOME: '/app/home',

  // Glucose Domain
  GLUCOSE_HISTORY: '/app/glucose/history',
  GLUCOSE_LOG: '/app/glucose/log',
  GLUCOSE_DETAILS: '/app/glucose/reading/:readingId',

  // Diet & Nutrition Domain
  DIET: '/app/diet',
  DIET_EXPLORE: '/app/diet/explore',
  DIET_FOOD_DETAILS: '/app/diet/food/:foodId',
  DIET_LOG: '/app/diet/log',
  DIET_SUMMARY: '/app/diet/summary',

  // DIVA AI
  ASSISTANT: '/app/assistant',

  // Medications Domain
  MEDS: '/app/medications',
  MEDS_SEARCH: '/app/medications/search',
  MEDS_ADD: '/app/medications/add',
  MEDS_REMINDER_DETAILS: '/app/medications/reminder/:medId',

  // Activity Domain
  ACTIVITY: '/app/activity',
  ACTIVITY_WALKING: '/app/activity/walking',
  ACTIVITY_RUNNING: '/app/activity/running',
  ACTIVITY_CYCLING: '/app/activity/cycling',
  ACTIVITY_HISTORY: '/app/activity/history',

  // Reports & Notifications
  REPORTS: '/app/reports',
  EXPORT_RECORDS: '/app/reports/export',
  EXPORT_VIEWER: '/app/reports/export/viewer',
  NOTIFICATIONS: '/app/notifications',

  // Settings & Profile
  SETTINGS: '/app/settings',
  SETTINGS_PROFILE: '/app/settings/profile',
  SETTINGS_FOOD_PREFS: '/app/settings/food-preferences',
  SETTINGS_HEALTH_PREFS: '/app/settings/health-preferences',
  SETTINGS_NOTIF_PREFS: '/app/settings/notifications',
  SETTINGS_SECURITY: '/app/settings/security',
  SETTINGS_CHANGE_PASSWORD: '/app/settings/change-password',
  SETTINGS_HELP: '/app/settings/help',
  SETTINGS_PRIVACY: '/app/settings/privacy-policy',
  SETTINGS_TERMS: '/app/settings/terms',
  SETTINGS_DELETE_ACCOUNT: '/app/settings/delete-account',
} as const

export interface NavItemConfig {
  id: string
  label: string
  shortLabel?: string
  to: string
  icon: LucideIcon
  badge?: string
  matchPrefixes?: string[]
}

export interface NavSectionConfig {
  id: string
  label: string
  items: NavItemConfig[]
}

export const WORKSPACE_NAV_SECTIONS: NavSectionConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        id: 'home',
        label: 'Dashboard',
        shortLabel: 'Home',
        to: ROUTES.HOME,
        icon: Home,
        matchPrefixes: ['/app/home'],
      },
      {
        id: 'assistant',
        label: 'DIVA AI',
        shortLabel: 'DIVA',
        to: ROUTES.ASSISTANT,
        icon: Bot,
        badge: 'AI',
        matchPrefixes: ['/app/assistant'],
      },
    ],
  },
  {
    id: 'care',
    label: 'Care & Tracking',
    items: [
      {
        id: 'glucose',
        label: 'Glucose Tracking',
        shortLabel: 'Glucose',
        to: ROUTES.GLUCOSE_HISTORY,
        icon: Droplets,
        matchPrefixes: ['/app/glucose'],
      },
      {
        id: 'diet',
        label: 'Diet & Snap Food',
        shortLabel: 'Diet',
        to: ROUTES.DIET,
        icon: Utensils,
        matchPrefixes: ['/app/diet'],
      },
      {
        id: 'meds',
        label: 'Medications',
        shortLabel: 'Meds',
        to: ROUTES.MEDS,
        icon: Pill,
        matchPrefixes: ['/app/medications'],
      },
      {
        id: 'activity',
        label: 'Activity & Fitness',
        shortLabel: 'Activity',
        to: ROUTES.ACTIVITY,
        icon: Activity,
        matchPrefixes: ['/app/activity'],
      },
    ],
  },
  {
    id: 'insights',
    label: 'Insights & System',
    items: [
      {
        id: 'reports',
        label: 'Weekly Reports',
        shortLabel: 'Reports',
        to: ROUTES.REPORTS,
        icon: BarChart3,
        matchPrefixes: ['/app/reports'],
      },
      {
        id: 'notifications',
        label: 'Notifications',
        shortLabel: 'Alerts',
        to: ROUTES.NOTIFICATIONS,
        icon: Bell,
        matchPrefixes: ['/app/notifications'],
      },
      {
        id: 'settings',
        label: 'Settings & Profile',
        shortLabel: 'Settings',
        to: ROUTES.SETTINGS,
        icon: Settings,
        matchPrefixes: ['/app/settings'],
      },
      {
        id: 'design-system',
        label: 'Design System',
        shortLabel: 'UI Kit',
        to: ROUTES.DESIGN_SYSTEM,
        icon: Palette,
        matchPrefixes: ['/design-system'],
      },
    ],
  },
]

// Mobile Bottom Dock mirrors Android's 5 primary destinations: Home, Diet, AI, Meds, Reports
export const MOBILE_DOCK_TABS: NavItemConfig[] = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    to: ROUTES.HOME,
    icon: Home,
    matchPrefixes: ['/app/home', '/app/notifications'],
  },
  {
    id: 'diet',
    label: 'Diet',
    shortLabel: 'Diet',
    to: ROUTES.DIET,
    icon: Utensils,
    matchPrefixes: ['/app/diet'],
  },
  {
    id: 'assistant',
    label: 'DIVA AI',
    shortLabel: 'AI',
    to: ROUTES.ASSISTANT,
    icon: Bot,
    matchPrefixes: ['/app/assistant'],
  },
  {
    id: 'meds',
    label: 'Meds',
    shortLabel: 'Meds',
    to: ROUTES.MEDS,
    icon: Pill,
    matchPrefixes: ['/app/medications'],
  },
  {
    id: 'reports',
    label: 'Reports',
    shortLabel: 'Reports',
    to: ROUTES.REPORTS,
    icon: BarChart3,
    matchPrefixes: ['/app/reports'],
  },
]

export interface RouteMeta {
  path: string
  title: string
  subtitle: string
  section: string
  androidScreen: string
  endpoints: string[]
  allowedStates: AuthAccessState[]
  icon: LucideIcon
}

export const ROUTE_CATALOG: RouteMeta[] = [
  {
    path: ROUTES.DESIGN_SYSTEM,
    title: 'DiaWell Design System & Layout Studio',
    subtitle: 'Tokens, typography, reusable components, overlays, and responsive navigation.',
    section: 'Foundation',
    androidScreen: 'Color.kt, Theme.kt, Type.kt, FluidGlassButtons.kt',
    endpoints: ['Static UI Foundation'],
    allowedStates: ['guest', 'onboarding_profile', 'locked', 'authenticated'],
    icon: Palette,
  },
  {
    path: ROUTES.ONBOARDING,
    title: 'Welcome Onboarding',
    subtitle: '3-step introduction to Food AI, Medication Schedules, and Weekly Progress.',
    section: 'Auth & Onboarding',
    androidScreen: 'OnboardingContainerScreen.kt',
    endpoints: ['Local Onboarding Gate'],
    allowedStates: ['guest'],
    icon: HeartPulse,
  },
  {
    path: ROUTES.LOGIN,
    title: 'Patient Sign In',
    subtitle: 'Authenticate into DiaWell and restore personalized diabetes profile.',
    section: 'Auth & Onboarding',
    androidScreen: 'LoginScreen.kt',
    endpoints: ['POST /auth/login.php'],
    allowedStates: ['guest'],
    icon: Shield,
  },
  {
    path: ROUTES.SIGNUP,
    title: 'Create DiaWell Account',
    subtitle: 'Register a patient account and proceed into guided health onboarding.',
    section: 'Auth & Onboarding',
    androidScreen: 'SignUpScreen.kt',
    endpoints: ['POST /auth/signup.php'],
    allowedStates: ['guest'],
    icon: UserCog,
  },
  {
    path: ROUTES.FORGOT_PASSWORD,
    title: 'Reset Password',
    subtitle: 'Recover account credentials using verified email password reset.',
    section: 'Auth & Onboarding',
    androidScreen: 'ForgotPasswordScreen.kt',
    endpoints: ['POST /auth/forgotpassword.php'],
    allowedStates: ['guest'],
    icon: Lock,
  },
  {
    path: ROUTES.SETUP_PROFILE,
    title: 'Patient Profile Setup',
    subtitle: 'Step 1 onboarding: diabetes type, demographics, anthropometrics & baseline glucose.',
    section: 'Profile Setup',
    androidScreen: 'PatientProfileScreen.kt',
    endpoints: ['POST /auth/patientdetails.php', 'GET/POST /auth/uploadprofile.php'],
    allowedStates: ['onboarding_profile', 'authenticated'],
    icon: UserCog,
  },
  {
    path: ROUTES.SETUP_HEALTH_PREFS,
    title: 'Health & Lifestyle Preferences',
    subtitle: 'Step 2 onboarding: care focus, dietary pattern, allergies, and exercise baseline.',
    section: 'Profile Setup',
    androidScreen: 'HealthPreferencesScreen.kt',
    endpoints: ['POST /auth/healthpreferences.php'],
    allowedStates: ['onboarding_profile', 'authenticated'],
    icon: SlidersHorizontal,
  },
  {
    path: ROUTES.APP_LOCK,
    title: 'Privacy Lock Screen',
    subtitle: 'Session PIN verification gate before resuming patient workspace.',
    section: 'Security Gate',
    androidScreen: 'AppLockScreen.kt',
    endpoints: ['Local Session Unlock Gate'],
    allowedStates: ['locked'],
    icon: Lock,
  },
  {
    path: ROUTES.HOME,
    title: 'Patient Care Dashboard',
    subtitle: 'Unified overview of glucose telemetry, nutrition budget, medications, routine check-ins, and activity.',
    section: 'Overview',
    androidScreen: 'HomeScreen.kt',
    endpoints: ['GET /home/dashboard.php'],
    allowedStates: ['authenticated'],
    icon: Home,
  },
  {
    path: ROUTES.GLUCOSE_HISTORY,
    title: 'Glucose History & Trends',
    subtitle: 'Time-series blood glucose trends across 7 days, 30 days, and 3 months with reading table.',
    section: 'Glucose Tracking',
    androidScreen: 'GlucoseHistoryScreen.kt',
    endpoints: ['GET /glucose/history.php'],
    allowedStates: ['authenticated'],
    icon: Droplets,
  },
  {
    path: ROUTES.GLUCOSE_LOG,
    title: 'Log Glucose Reading',
    subtitle: 'Record fasting, pre-meal, post-meal, or bedtime blood sugar in mg/dL.',
    section: 'Glucose Tracking',
    androidScreen: 'LogGlucoseScreen.kt',
    endpoints: ['POST /glucose/log.php'],
    allowedStates: ['authenticated'],
    icon: Droplets,
  },
  {
    path: ROUTES.GLUCOSE_DETAILS,
    title: 'Glucose Reading Details',
    subtitle: 'Inspect single blood glucose entry metrics, trend context, or remove reading.',
    section: 'Glucose Tracking',
    androidScreen: 'ReadingDetailsScreen.kt',
    endpoints: ['GET /glucose/details.php', 'POST/DELETE /glucose/details.php'],
    allowedStates: ['authenticated'],
    icon: Droplets,
  },
  {
    path: ROUTES.DIET,
    title: 'Daily Diet Plan & Snap Food',
    subtitle: 'AI meal planning calendar, health-adjusted targets, and camera/upload Qwen Snap Food analyzer.',
    section: 'Diet & Nutrition',
    androidScreen: 'DailyDietPlanScreen.kt & SnapFoodComponents.kt',
    endpoints: ['POST /api/analyze_food.php', 'GET/POST /diet/log.php'],
    allowedStates: ['authenticated'],
    icon: Utensils,
  },
  {
    path: ROUTES.DIET_EXPLORE,
    title: 'Explore Diabetic-Friendly Foods',
    subtitle: 'Search foods catalog with glycemic index, calories, and macro filters.',
    section: 'Diet & Nutrition',
    androidScreen: 'ExploreFoodScreen.kt',
    endpoints: ['GET /diet/explore.php'],
    allowedStates: ['authenticated'],
    icon: Utensils,
  },
  {
    path: ROUTES.DIET_FOOD_DETAILS,
    title: 'Food Nutrition & GI Details',
    subtitle: 'Inspect glycemic index impact, carbs, protein, fat, and add serving to daily log.',
    section: 'Diet & Nutrition',
    androidScreen: 'FoodDetailsScreen.kt',
    endpoints: ['GET /diet/details.php', 'POST /diet/log.php'],
    allowedStates: ['authenticated'],
    icon: Utensils,
  },
  {
    path: ROUTES.DIET_LOG,
    title: 'Daily Food Log',
    subtitle: 'Review meals logged across Breakfast, Lunch, Snacks, and Dinner.',
    section: 'Diet & Nutrition',
    androidScreen: 'FoodLogScreen.kt',
    endpoints: ['GET /diet/log.php', 'POST /diet/log.php'],
    allowedStates: ['authenticated'],
    icon: Utensils,
  },
  {
    path: ROUTES.DIET_SUMMARY,
    title: 'Nutrition Macro Summary',
    subtitle: 'Aggregate daily caloric distribution and carbohydrate compliance breakdown.',
    section: 'Diet & Nutrition',
    androidScreen: 'NutritionSummaryScreen.kt',
    endpoints: ['GET /diet/summary.php'],
    allowedStates: ['authenticated'],
    icon: Utensils,
  },
  {
    path: ROUTES.ASSISTANT,
    title: 'DIVA AI Health Companion',
    subtitle: 'Context-aware diabetes assistant powered by your live glucose, meal, and activity records.',
    section: 'AI Companion',
    androidScreen: 'AiChatbotScreen.kt',
    endpoints: ['GET /ai/chat.php', 'POST /ai/chat.php'],
    allowedStates: ['authenticated'],
    icon: Bot,
  },
  {
    path: ROUTES.MEDS,
    title: 'Medications & Reminders',
    subtitle: 'Manage active prescriptions, schedules, taken/missed logs, and adherence.',
    section: 'Medications',
    androidScreen: 'MedicationsScreen.kt',
    endpoints: ['GET /meds/list.php', 'POST /meds/delete.php'],
    allowedStates: ['authenticated'],
    icon: Pill,
  },
  {
    path: ROUTES.MEDS_SEARCH,
    title: 'Search Medications',
    subtitle: 'Find standard diabetes medications, dosages, and formulations.',
    section: 'Medications',
    androidScreen: 'SearchMedicationScreen.kt',
    endpoints: ['GET /meds/search.php'],
    allowedStates: ['authenticated'],
    icon: Pill,
  },
  {
    path: ROUTES.MEDS_ADD,
    title: 'Set Medication Reminder',
    subtitle: 'Configure dose timing relative to meals, dates, and reminder frequency.',
    section: 'Medications',
    androidScreen: 'SetMedicationReminderScreen.kt',
    endpoints: ['POST /meds/add.php'],
    allowedStates: ['authenticated'],
    icon: CalendarClock,
  },
  {
    path: ROUTES.MEDS_REMINDER_DETAILS,
    title: 'Medication Dose Check-In',
    subtitle: 'Mark scheduled medication doses as Taken, Snoozed, or Skipped.',
    section: 'Medications',
    androidScreen: 'MedicationReminderScreen.kt',
    endpoints: ['POST /meds/update_status.php'],
    allowedStates: ['authenticated'],
    icon: Pill,
  },
  {
    path: ROUTES.ACTIVITY,
    title: 'Activity Tracking Studio',
    subtitle: 'Personalized workout targets paired with pre/post blood sugar logging.',
    section: 'Activity & Fitness',
    androidScreen: 'ActivityTrackingScreen.kt',
    endpoints: ['GET /activity/recommendations.php', 'POST /activity/log.php'],
    allowedStates: ['authenticated'],
    icon: Activity,
  },
  {
    path: ROUTES.ACTIVITY_WALKING,
    title: 'Walking Session Tracker',
    subtitle: 'Track walking duration, distance, calories, and glycemic impact.',
    section: 'Activity & Fitness',
    androidScreen: 'WalkingScreen.kt',
    endpoints: ['POST /activity/log.php'],
    allowedStates: ['authenticated'],
    icon: Activity,
  },
  {
    path: ROUTES.ACTIVITY_RUNNING,
    title: 'Running Session Tracker',
    subtitle: 'Track running workout pace, intensity, and pre/post glucose reading.',
    section: 'Activity & Fitness',
    androidScreen: 'RunningScreen.kt',
    endpoints: ['POST /activity/log.php'],
    allowedStates: ['authenticated'],
    icon: Activity,
  },
  {
    path: ROUTES.ACTIVITY_CYCLING,
    title: 'Cycling Session Tracker',
    subtitle: 'Track cycling distance, energy burn, and recovery telemetry.',
    section: 'Activity & Fitness',
    androidScreen: 'CyclingScreen.kt',
    endpoints: ['POST /activity/log.php'],
    allowedStates: ['authenticated'],
    icon: Activity,
  },
  {
    path: ROUTES.ACTIVITY_HISTORY,
    title: 'Workout History',
    subtitle: 'Historical table of logged workouts, calories burned, and durations.',
    section: 'Activity & Fitness',
    androidScreen: 'ActivityHistoryScreen.kt',
    endpoints: ['GET /activity/history.php'],
    allowedStates: ['authenticated'],
    icon: Activity,
  },
  {
    path: ROUTES.REPORTS,
    title: 'Weekly Health Report',
    subtitle: '7-day adherence summary combining glucose stability, meal logs, meds, and workouts.',
    section: 'Reports & Export',
    androidScreen: 'WeeklyReportScreen.kt',
    endpoints: ['GET /reports/weekly.php'],
    allowedStates: ['authenticated'],
    icon: BarChart3,
  },
  {
    path: ROUTES.EXPORT_RECORDS,
    title: 'Export Health Records',
    subtitle: 'Generate clinician-ready CSV or JSON diabetes summaries.',
    section: 'Reports & Export',
    androidScreen: 'ExportRecordsScreen.kt',
    endpoints: ['GET /settings/export_records.php'],
    allowedStates: ['authenticated'],
    icon: FileDown,
  },
  {
    path: ROUTES.EXPORT_VIEWER,
    title: 'Exported Report Viewer',
    subtitle: 'Inspect, print, or download formatted health report outputs.',
    section: 'Reports & Export',
    androidScreen: 'ExportReportViewerScreen.kt',
    endpoints: ['GET /settings/export_records.php'],
    allowedStates: ['authenticated'],
    icon: FileDown,
  },
  {
    path: ROUTES.NOTIFICATIONS,
    title: 'Notifications & Smart Nudges',
    subtitle: 'Medication alerts, meal reminders, glucose check-ins, and weekly readiness notifications.',
    section: 'Notifications',
    androidScreen: 'NotificationsScreen.kt',
    endpoints: [
      'GET /notifications/list.php',
      'POST /notifications/mark_read.php',
      'POST /notifications/clear_all.php',
    ],
    allowedStates: ['authenticated'],
    icon: Bell,
  },
  {
    path: ROUTES.SETTINGS,
    title: 'Settings Hub',
    subtitle: 'Account profile, appearance mode, preferences, privacy controls, and support.',
    section: 'Settings',
    androidScreen: 'SettingsScreen.kt',
    endpoints: ['GET /auth/myprofile.php', 'POST /auth/logout.php'],
    allowedStates: ['authenticated'],
    icon: Settings,
  },
  {
    path: ROUTES.SETTINGS_PROFILE,
    title: 'Edit Personal Profile',
    subtitle: 'Update name, diabetes details, physical metrics, target glucose, and avatar photo.',
    section: 'Settings',
    androidScreen: 'EditProfileScreen.kt',
    endpoints: ['POST /auth/editprofile.php', 'POST /auth/uploadprofile.php'],
    allowedStates: ['authenticated'],
    icon: UserCog,
  },
  {
    path: ROUTES.SETTINGS_FOOD_PREFS,
    title: 'Food & Dietary Preferences',
    subtitle: 'Manage Vegetarian/Vegan/Non-Veg preferences, allergies, cuisines, and foods to avoid.',
    section: 'Settings',
    androidScreen: 'FoodPreferencesSettingsScreen.kt',
    endpoints: ['GET/POST /auth/foodpreferences.php'],
    allowedStates: ['authenticated'],
    icon: Utensils,
  },
  {
    path: ROUTES.SETTINGS_HEALTH_PREFS,
    title: 'Health & Exercise Preferences',
    subtitle: 'Adjust care focus area and activity intensity goals.',
    section: 'Settings',
    androidScreen: 'HealthPreferencesScreen.kt',
    endpoints: ['POST /auth/healthpreferences.php'],
    allowedStates: ['authenticated'],
    icon: SlidersHorizontal,
  },
  {
    path: ROUTES.SETTINGS_NOTIF_PREFS,
    title: 'Notification Preferences',
    subtitle: 'Toggle medication reminders, smart nudges, meal check-ins, and quiet hours.',
    section: 'Settings',
    androidScreen: 'NotificationPreferencesScreen.kt',
    endpoints: ['GET/POST /settings/notification_preferences.php'],
    allowedStates: ['authenticated'],
    icon: Bell,
  },
  {
    path: ROUTES.SETTINGS_SECURITY,
    title: 'Privacy & Security',
    subtitle: 'App PIN lock controls, data & AI telemetry consent, and security actions.',
    section: 'Settings',
    androidScreen: 'PrivacySecurityScreen.kt',
    endpoints: ['Local Security + Account Endpoints'],
    allowedStates: ['authenticated'],
    icon: Shield,
  },
  {
    path: ROUTES.SETTINGS_CHANGE_PASSWORD,
    title: 'Change Password',
    subtitle: 'Update account password securely with current credential verification.',
    section: 'Settings',
    androidScreen: 'ChangePasswordScreen.kt',
    endpoints: ['POST /settings/change_password.php'],
    allowedStates: ['authenticated'],
    icon: Lock,
  },
  {
    path: ROUTES.SETTINGS_HELP,
    title: 'Help & Support',
    subtitle: 'Diabetes care FAQs, DIVA AI quick assistance, and contact channels.',
    section: 'Settings',
    androidScreen: 'HelpSupportScreen.kt',
    endpoints: ['Local Help & AI Routing'],
    allowedStates: ['authenticated'],
    icon: HelpCircle,
  },
  {
    path: ROUTES.SETTINGS_PRIVACY,
    title: 'Privacy Policy',
    subtitle: 'DiaWell clinical health data handling and user privacy commitments.',
    section: 'Legal',
    androidScreen: 'PrivacyPolicyScreen.kt',
    endpoints: ['Static Document'],
    allowedStates: ['guest', 'onboarding_profile', 'locked', 'authenticated'],
    icon: Shield,
  },
  {
    path: ROUTES.SETTINGS_TERMS,
    title: 'Terms of Use',
    subtitle: 'Wellness application guidelines, medical disclaimer, and service terms.',
    section: 'Legal',
    androidScreen: 'TermsOfUseScreen.kt',
    endpoints: ['Static Document'],
    allowedStates: ['guest', 'onboarding_profile', 'locked', 'authenticated'],
    icon: Shield,
  },
  {
    path: ROUTES.SETTINGS_DELETE_ACCOUNT,
    title: 'Delete Account',
    subtitle: 'Permanent account & clinical data removal with password verification.',
    section: 'Settings',
    androidScreen: 'DeleteAccountScreen.kt',
    endpoints: ['POST /settings/delete_account.php'],
    allowedStates: ['authenticated'],
    icon: Shield,
  },
]

export function isNavItemActive(pathname: string, item: NavItemConfig): boolean {
  if (pathname === item.to) return true
  return (item.matchPrefixes ?? []).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function resolveRouteMeta(pathname: string): RouteMeta {
  const exact = ROUTE_CATALOG.find((r) => r.path === pathname)
  if (exact) return exact

  if (pathname.startsWith('/app/glucose/reading/')) {
    return ROUTE_CATALOG.find((r) => r.path === ROUTES.GLUCOSE_DETAILS)!
  }
  if (pathname.startsWith('/app/diet/food/')) {
    return ROUTE_CATALOG.find((r) => r.path === ROUTES.DIET_FOOD_DETAILS)!
  }
  if (pathname.startsWith('/app/medications/reminder/')) {
    return ROUTE_CATALOG.find((r) => r.path === ROUTES.MEDS_REMINDER_DETAILS)!
  }

  return ROUTE_CATALOG[0]
}

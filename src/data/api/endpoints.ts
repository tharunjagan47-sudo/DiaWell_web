/**
 * Exact relative endpoint paths matching DiaWell PHP backend modules.
 * Resolved against VITE_API_BASE_URL (/diawell_backend via Vite proxy in dev).
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: 'auth/login.php',
    SIGNUP: 'auth/signup.php',
    REGISTER: 'auth/register.php',
    FORGOT_PASSWORD: 'auth/forgotpassword.php',
    LOGOUT: 'auth/logout.php',
  },
  PROFILE: {
    EDIT_PROFILE: 'auth/editprofile.php',
    PATIENT_DETAILS: 'auth/patientdetails.php',
    HEALTH_PREFERENCES: 'auth/healthpreferences.php',
    FOOD_PREFERENCES: 'auth/foodpreferences.php',
    UPLOAD_PROFILE: 'auth/uploadprofile.php',
    MY_PROFILE: 'auth/myprofile.php',
    UPDATE_PROFILE_PIC: 'update_profile_pic.php',
  },
  HOME: {
    DASHBOARD: 'home/dashboard.php',
  },
  GLUCOSE: {
    LOG: 'glucose/log.php',
    HISTORY: 'glucose/history.php',
    DETAILS: 'glucose/details.php',
  },
  DIET: {
    AI_RECOMMENDATIONS: 'ai/food_recommendations.php',
    ANALYZE_FOOD: 'ai/analyze_food.php',
    EXPLORE: 'diet/explore.php',
    DETAILS: 'diet/details.php',
    LOG: 'diet/log.php',
    SUMMARY: 'diet/summary.php',
  },
  MEDS: {
    LIST: 'meds/list.php',
    ADD: 'meds/add.php',
    UPDATE_STATUS: 'meds/update_status.php',
    DELETE: 'meds/delete.php',
    SEARCH: 'meds/search.php',
  },
  ACTIVITY: {
    RECOMMENDATIONS: 'activity/recommendations.php',
    LOG: 'activity/log.php',
    HISTORY: 'activity/history.php',
  },
  AI: {
    CHAT: 'ai/chat.php',
  },
  REPORTS: {
    WEEKLY: 'reports/weekly.php',
  },
  NOTIFICATIONS: {
    LIST: 'notifications/list.php',
    MARK_READ: 'notifications/mark_read.php',
    CLEAR_ALL: 'notifications/clear_all.php',
  },
  SETTINGS: {
    NOTIFICATION_PREFERENCES: 'settings/notification_preferences.php',
    CHANGE_PASSWORD: 'settings/change_password.php',
    EXPORT_PATIENT_REPORT: 'export_patient_report.php',
    EXPORT_RECORDS: 'settings/export_records.php',
    DELETE_ACCOUNT: 'settings/delete_account.php',
    RESET_LOGS: 'settings/reset_logs.php',
  },
} as const

export interface NotificationPreferencesData {
  user_id: number
  medication_reminders: boolean
  meal_logging_reminders: boolean
  glucose_checkins: boolean
  weekly_report_alerts: boolean
  updated_at?: string | null
  is_customized?: boolean
}

export interface UpdateNotificationPreferencesRequest {
  medication_reminders: boolean
  meal_logging_reminders: boolean
  glucose_checkins: boolean
  weekly_report_alerts: boolean
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
  confirm_password: string
}

export interface ExportPatientProfile {
  name: string
  email: string
  phone?: string
  gender?: string
  blood_group?: string
  diabetes_type?: string
  age?: number | null
  height_cm?: number | null
  weight_kg?: number | null
  current_glucose?: number | null
  target_glucose?: number | null
}

export interface ExportSummary {
  period_label: string
  start_date: string
  end_date: string
  total_glucose_readings: number
  average_glucose: number
  min_glucose: number
  max_glucose: number
  in_target_percent: number
  estimated_hba1c: number
  total_meals_logged: number
  total_calories: number
  average_daily_calories: number
  total_carbs_g: number
  total_medications: number
  taken_medications: number
  adherence_percent: number
  total_workouts: number
  total_activity_mins: number
  total_activity_calories: number
  care_status: string
}

export interface ExportRecordsData {
  user_id: number
  export_date: string
  range: string
  days: string
  patient: ExportPatientProfile
  summary: ExportSummary
  glucose_readings: Array<Record<string, unknown>>
  food_logs: Array<Record<string, unknown>>
  medications: Array<Record<string, unknown>>
  activity_logs: Array<Record<string, unknown>>
  export_text?: string | null
  ml_insights?: MlReportInsights | null
}

export interface MlReportInsights {
  algorithm: string
  risk_level: string
  risk_confidence_pct: number
  predicted_7d_avg_glucose: number
  predicted_7d_ehba1c: number
  key_drivers: string[]
  activity_insights?: {
    glucose: string[]
    medication: string[]
    diet: string[]
    activity: string[]
  }
  clinical_assessment_note: string
}

export interface DeleteAccountRequest {
  password: string
}

export interface ChatPatientContext {
  patient_name?: string | null
  latest_glucose?: string | null
  avg_glucose?: number | null
  estimated_hba1c?: number | null
  glucose_history_count?: number
  active_medications?: string | null
  today_water_glasses?: string | null
  today_calories_in?: string | null
  today_calories_burned?: string | null
  food_preferences?: string | null
}

export interface ChatHistoryMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatRequest {
  prompt: string
  message?: string
  model?: string
  temperature?: number
  user_id?: number | null
  patient_context?: ChatPatientContext | null
  history?: ChatHistoryMessage[] | null
}

export interface ChatResponse {
  success: boolean
  status?: string
  model?: string | null
  response?: string | null
  reply?: string | null
  message?: string | null
  answer?: string | null
  created_at?: string | null
  duration_ms?: number | null
  data?: {
    response?: string
    reply?: string
    message?: string
  } | null
}

export type ChatSender = 'user' | 'ai'

export type ClinicalAlertType =
  | 'none'
  | 'hypoglycemia_warning'
  | 'hyperglycemia_warning'
  | 'ketone_warning'
  | 'general_clinical_alert'

export type ChatBadgeType =
  | 'high_fibre'
  | 'calories'
  | 'carbohydrates'
  | 'protein'
  | 'met_activity'
  | 'general'

export interface NutritionMetricBadge {
  label: string
  value: string
  isHighlight: boolean
  badgeType: ChatBadgeType
}

export interface ChatMessage {
  id: string
  sender: ChatSender
  text: string
  timestamp: number
  alertType: ClinicalAlertType
  metrics: NutritionMetricBadge[]
  isError?: boolean
}

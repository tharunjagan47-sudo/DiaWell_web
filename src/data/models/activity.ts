export interface ActivityRecommendationItem {
  activity: string
  icon: string
  duration_minutes?: number | null
  distance_km?: number | null
  speed_kmh?: number | null
  speed_source?: string | null
  met_value?: number | null
  intensity: string
  estimated_calories_burned?: number | null
  compendium_code?: number | null
  compendium_description?: string | null
  reason: string
  safety_note: string
}

export interface ActivityUserContext {
  user_id?: number | null
  age?: number | null
  height_cm?: number | null
  weight_kg?: number | null
  bmi?: number | null
  current_glucose_mg_dl?: number | null
  target_glucose_mg_dl?: number | null
  reading_type?: string | null
  fitness_level?: string | null
  safety_clearance: boolean
  status_code?: string | null
}

export interface ActivityRecommendationsData {
  success?: boolean
  recommendations: ActivityRecommendationItem[]
  user_context?: ActivityUserContext | null
  safety_guidance?: string | null
  message?: string | null
}

export interface LogActivityRequest {
  user_id?: number
  activity_type: string
  duration_mins: number
  distance_km: number
  calories_kcal: number
  glucose_before?: number | null
  glucose_after?: number | null
  activity_date?: string | null
  activity_time?: string | null
  notes?: string | null
}

export interface LoggedActivityData {
  id: number
  user_id: number
  type: string
  icon?: string
  duration_mins: number
  distance_km: number
  calories_kcal: number
  glucose_before?: number | null
  glucose_after?: number | null
  date?: string
  time?: string
}

export interface ActivityHistorySummary {
  total_workouts: number
  total_distance_km: number
  total_calories_kcal: number
  average_duration_mins: number
}

export interface ActivityHistoryItem {
  id: string
  type: string
  icon: string
  date: string
  raw_date: string
  durationMins: number
  distanceKm: number
  caloriesKcal: number
  glucoseBefore: number
  glucoseAfter: number
  notes: string
}

export interface ActivityHistoryData {
  user_id: number
  filter: string
  summary: ActivityHistorySummary
  workouts: ActivityHistoryItem[]
}

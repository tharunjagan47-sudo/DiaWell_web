export interface HomeAiTip {
  title: string
  tip: string
}

export interface HomeRoutineItem {
  icon: string
  label: string
  is_done: boolean
}

export interface HomeProfile {
  name: string
  diabetes_type: string
  age?: number | null
  gender?: string | null
  photo_url?: string | null
  profile_pic?: string | null
}

export interface HomeMetricItem {
  title: string
  value: string
  value_num?: number | null
  subtitle: string
  status_text: string
  status_bg: string
  status_color: string
}

export interface HomeMetrics {
  glucose?: HomeMetricItem | null
  nutrition?: HomeMetricItem | null
  medication?: HomeMetricItem | null
  weekly_progress?: HomeMetricItem | null
}

export interface DashboardData {
  user_id: number
  greeting: string
  wellness_subtitle: string
  streak_badge: string
  target_badge: string
  streak_days: number
  target_fasting_glucose?: number | null
  target_postmeal_glucose?: number | null
  ai_tip?: HomeAiTip | null
  routine: HomeRoutineItem[]
  profile?: HomeProfile | null
  metrics?: HomeMetrics | null
}

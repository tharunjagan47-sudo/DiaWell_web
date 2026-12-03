export interface WeeklyGlucoseSummary {
  average: string
  average_num: number
  time_in_range_percent: number
  above_target_percent: number
  below_target_percent: number
  summary_tag: string
}

export interface WeeklyNutritionSummary {
  total_meals_logged: number
  total_calories: string
  daily_average_calories: string
  meal_chart_data: number[]
}

export interface WeeklyMedicationSummary {
  adherence_percent: number
  status_label: string
}

export interface WeeklyActivitySummary {
  total_active_mins: number
  workout_count: number
  summary_label: string
}

export interface WeeklyGlucoseChartPoint {
  day: string
  date: string
  average_glucose: number
}

export interface WeeklyReportData {
  user_id: number
  week_label: string
  start_date: string
  end_date: string
  glucose: WeeklyGlucoseSummary
  nutrition: WeeklyNutritionSummary
  medication: WeeklyMedicationSummary
  activity: WeeklyActivitySummary
  chart_data: WeeklyGlucoseChartPoint[]
}

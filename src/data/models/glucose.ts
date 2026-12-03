export interface LogGlucoseRequest {
  reading_value: number
  reading_type: string
  reading_date: string
  reading_time: string
  notes: string
}

export interface LoggedGlucoseData {
  reading_id: number
  user_id: number
  reading_value: number
  reading_type: string
  reading_date: string
  reading_time: string
  notes?: string | null
}

export interface GlucoseStats {
  average: string
  average_num: number
  lowest: string
  lowest_num: number
  highest: string
  highest_num: number
  readings_count: string
  count: number
}

export interface GlucoseChartPoint {
  date: string
  time: string
  value: number
  type: string
}

export interface GlucoseReadingItem {
  id: number
  date: string
  raw_date?: string | null
  time: string
  raw_time?: string | null
  value: string
  reading_type: string
  notes?: string | null
}

export interface GlucoseHistoryData {
  user_id: number
  range: string
  date_range_label: string
  stats: GlucoseStats
  chart_data: GlucoseChartPoint[]
  readings: GlucoseReadingItem[]
}

export interface GlucoseRecentPoint {
  id: number
  value: number
  date: string
  time: string
}

export interface GlucoseDetailsData {
  id: number
  user_id: number
  reading_type: string
  reading_value: string
  reading_value_num: number
  unit: string
  date_time_label: string
  reading_date: string
  reading_time: string
  notes: string
  recent_readings: GlucoseRecentPoint[]
  ai_trend_summary: string
}

export interface DeleteGlucoseData {
  deleted_reading_id: number
}

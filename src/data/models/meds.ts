export interface MedsStats {
  total: number
  taken: number
  upcoming: number
  adherence_percent: number
}

export interface MedicationItem {
  id: number
  name: string
  dose: string
  reminder_time: string
  raw_time: string
  reminder_date: string
  timing: string
  frequency: string
  status: string
  status_color: string
  status_bg: string
  notes: string
  therapeutic_class: string
  category: string
  manufacturer: string
  primary_ingredient: string
  packaging: string
  dosage_form: string
}

export interface MedicationsData {
  user_id: number
  date: string
  date_label: string
  stats: MedsStats
  medications: MedicationItem[]
}

export interface AddMedicationRequest {
  name: string
  dose: string
  reminder_time: string
  reminder_date: string
  timing?: string
  frequency?: string
  notes?: string
  therapeutic_class?: string | null
  category?: string | null
  manufacturer?: string | null
  primary_ingredient?: string | null
  packaging?: string | null
  dosage_form?: string | null
}

export interface UpdateMedicationStatusRequest {
  medication_id: number
  status: 'Taken' | 'Skipped' | 'Missed' | 'Snoozed' | 'Upcoming' | string
  user_id?: number
  medication_name?: string | null
  snooze_minutes?: number | null
  new_reminder_time?: string | null
}

export interface CatalogMedicationItem {
  product_id?: number
  name: string
  dose: string
  primary_ingredient: string
  primary_strength: string
  dosage_form: string
  category: string
  manufacturer: string
  packaging: string
  price_inr: string
  timing: string
  info: string
  icon: string
}

export interface SearchMedicationData {
  search_query: string
  count: number
  source: string
  medications: CatalogMedicationItem[]
}

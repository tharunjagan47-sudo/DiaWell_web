export interface FoodItem {
  id: number
  title: string
  category: string
  diet_type: string
  is_user_preference?: boolean
  preference_tag?: string | null
  portion: string
  calories: string
  calories_num: number
  carbs_g: number
  protein_g: number
  fat_g: number
  fiber_g: number
  free_sugar_g?: number
  sodium_mg?: number
  glycemic_index: string
  icon: string
  health_benefits?: string | null
}

export interface FoodExploreData {
  source?: string
  search_query?: string | null
  category?: string | null
  user_preference?: string | null
  count: number
  total_items?: number
  page?: number
  limit?: number
  foods: FoodItem[]
}

export interface FoodMacros {
  carbs_g: number
  protein_g: number
  fat_g: number
  fiber_g: number
  summary?: string | null
}

export interface GlycemicDetails {
  badge: string
  color: string
  bg_color: string
  description: string
}

export interface MicronutrientsData {
  free_sugar_g: number
  sodium_mg: number
  calcium_mg: number
  iron_mg: number
  vitamin_c_mg: number
  folate_ug: number
}

export interface FoodDetailsData {
  id: number
  title: string
  category: string
  diet_type: string
  portion: string
  calories: number
  calories_label: string
  macros: FoodMacros
  glycemic_index: string
  glycemic_details: GlycemicDetails
  micronutrients?: MicronutrientsData | null
  diabetic_guidance?: string | null
  icon: string
  ingredients: string[]
  health_benefits?: string | null
}

export interface FoodLogItem {
  id: number
  category: string
  time: string
  raw_time?: string | null
  title: string
  portion: string
  calories: string
  calories_num: number
  carbs_g: number
  protein_g: number
  fat_g: number
  icon: string
}

export interface FoodLogRequest {
  meal_category: string
  food_name: string
  portion: string
  calories: number
  carbs_g: number
  protein_g: number
  fat_g: number
  log_date?: string | null
  log_time?: string | null
  icon?: string
}

export interface LoggedMealReceipt {
  log_id: number
  user_id: number
  category: string
  food_name: string
  portion: string
  calories: string
  carbs_g: number
  protein_g: number
  fat_g: number
  log_date: string
  log_time: string
  icon: string
}

export interface DietNutritionSummary {
  total_calories: string
  total_calories_num: number
  carbs: string
  protein: string
  fat: string
  macros_label: string
}

export interface FoodLogData {
  user_id: number
  date: string
  date_label: string
  summary: DietNutritionSummary
  meals_count: number
  meals: FoodLogItem[]
}

export interface CalorieProgress {
  consumed: number
  target: number
  remaining: number
  consumed_label: string
  progress_percent: number
}

export interface MacroProgress {
  carbs_g: number
  protein_g: number
  fat_g: number
  summary_label: string
}

export interface MealsBreakdown {
  breakfast: string
  lunch: string
  snacks: string
  dinner: string
}

export interface NutritionSummaryData {
  user_id: number
  date: string
  date_label: string
  calories: CalorieProgress
  macros: MacroProgress
  meals_logged_count: number
  meals_breakdown: MealsBreakdown
}

export interface RecommendedFoodItem {
  id: number
  title: string
  dish_name?: string | null
  calories?: number | null
  calories_label: string
  carbs_g: number
  protein_g: number
  fat_g: number
  free_sugar_g: number
  fibre_g: number
  sodium_mg: number
  calcium_mg?: number | null
  iron_mg?: number | null
  vitamin_c_mg?: number | null
  folate_ug?: number | null
  category: string
  diet_type: string
  portion: string
  icon: string
  recommendation_score: number
  recommendation_reason: string
  highlights: string[]
  glycemic_impact?: GlycemicDetails | null
}

export interface DailyPlanData {
  breakfast: RecommendedFoodItem[]
  lunch: RecommendedFoodItem[]
  snack: RecommendedFoodItem[]
  dinner: RecommendedFoodItem[]
}

export interface DietPatientContext {
  diabetes_type?: string | null
  current_glucose_mg_dl?: number | null
  target_glucose_mg_dl?: number | null
  glucose_status?: string | null
  dietary_preference?: string | null
  allergies: string[]
  health_focus?: string | null
  activity_level?: string | null
  category_filter?: string | null
}

export interface AiRecommendationData {
  patient_context?: DietPatientContext | null
  hypoglycemia_alert?: string | null
  allergy_filtering_notes: string[]
  recommendations_count: number
  recommendations: RecommendedFoodItem[]
  daily_plan?: DailyPlanData | null
  disclaimer?: string | null
}

export interface SnapFoodSubItem {
  name: string
  portion: string
  calories: number
  carbs_g: number
  protein_g: number
  fat_g: number
  fiber_g: number
}

export interface SnapFoodAnalyzeResult {
  success: boolean
  status?: string
  vision_model?: string
  dish_name: string
  visual_description?: string
  meal_type: string
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  health_score: number
  health_reason: string
  items: SnapFoodSubItem[]
}

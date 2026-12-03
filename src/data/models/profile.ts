export interface HealthPreferencesData {
  id?: number
  user_id?: number
  blood_group?: string | null
  health_focus: string
  dietary_preferences: string[]
  allergies: string[]
  activity_level: string
  updated_at?: string | null
  is_configured?: boolean
}

export interface FoodPreferencesData {
  id?: number
  user_id: number
  preferred_diet: string
  allergies: string[]
  food_allergies?: string[]
  preferred_styles: string[]
  preferred_foods?: string[]
  foods_to_avoid: string[]
  updated_at?: string | null
  is_configured?: boolean
}

export interface ProfileData {
  user_id: number
  full_name: string
  email: string
  phone?: string | null
  gender?: string | null
  blood_group?: string | null
  diabetes_type: string
  age?: number | null
  height_cm?: number | null
  weight_kg?: number | null
  target_fasting_glucose?: number | null
  target_postmeal_glucose?: number | null
  profile_photo?: string | null
  profile_photo_url?: string | null
  profile_pic?: string | null
  current_glucose_mg_dl?: number | null
  target_glucose_mg_dl?: number | null
  created_at?: string | null
  health_preferences?: HealthPreferencesData | null
  food_preferences?: FoodPreferencesData | null
}

export interface UpdateProfileRequest {
  full_name?: string
  email?: string
  phone?: string | null
  gender?: string | null
  blood_group?: string | null
  diabetes_type?: string
  age?: number | null
  height_cm?: number | null
  weight_kg?: number | null
  target_fasting_glucose?: number | null
  target_postmeal_glucose?: number | null
  profile_pic?: string | null
}

export interface PatientDetailsRequest {
  user_id?: number
  diabetes_type: string
  gender?: string | null
  age: number
  height_cm: number
  weight_kg: number
  current_glucose_mg_dl: number
  target_glucose_mg_dl: number
}

export interface HealthPreferencesRequest {
  user_id?: number
  blood_group?: string | null
  health_focus?: string | null
  dietary_preferences: string[]
  allergies: string[]
  activity_level?: string | null
}

export interface UpdateFoodPreferencesRequest {
  preferred_diet: string
  allergies: string[]
  preferred_styles: string[]
  foods_to_avoid: string[]
}

export interface UploadProfilePhotoData {
  user_id?: number
  profile_photo?: string | null
  profile_photo_url?: string | null
  profile_pic?: string | null
  photo_path?: string | null
  photo_url?: string | null
}

export interface UpdateProfilePicRequest {
  user_id: number
  profile_pic: string
}

export interface RemoveProfilePhotoRequest {
  user_id: number
  action: 'remove'
  remove_photo: true
}

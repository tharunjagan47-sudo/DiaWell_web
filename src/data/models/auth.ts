export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  full_name: string
  email: string
  password: string
  confirm_password?: string
}

export interface ForgotPasswordRequest {
  email: string
  new_password: string
  confirm_new_password: string
}

export interface UserData {
  user_id?: number
  full_name?: string | null
  email?: string | null
  diabetes_type?: string | null
  age?: number | null
  gender?: string | null
  height_cm?: number | null
  weight_kg?: number | null
  current_glucose_mg_dl?: number | null
  target_glucose_mg_dl?: number | null
  profile_photo?: string | null
  profile_photo_url?: string | null
  profile_pic?: string | null
  is_profile_completed?: boolean
  next_screen?: string | null
  token?: string | null
}

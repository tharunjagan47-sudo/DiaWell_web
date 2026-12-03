export type UserRole = 'patient'

export type AuthAccessState = 'guest' | 'onboarding_profile' | 'locked' | 'authenticated'

export interface ApiResponse<T = unknown> {
  success: boolean
  status: 'success' | 'error'
  message: string
  data?: T
}

export interface UserSession {
  userId: number
  fullName: string
  email: string
  role?: UserRole
  diabetesType?: string | null
  age?: number | null
  heightCm?: number | null
  weightKg?: number | null
  currentGlucoseMgDl?: number | null
  targetGlucoseMgDl?: number | null
  profilePhotoUrl?: string | null
  isProfileCompleted?: boolean
}

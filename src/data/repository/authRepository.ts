import { authApi } from '@/data/api/authApi'
import { sessionManager } from '@/data/local/sessionManager'
import type { ForgotPasswordRequest, LoginRequest, RegisterRequest, UserData } from '@/data/models/auth'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'
import type { ApiResponse, UserSession } from '@/types/api'
import { resolveMediaUrl } from '@/utilities/mediaUrl'

export function mapUserDataToSession(user: UserData): UserSession | null {
  if (!user.user_id || user.user_id <= 0) {
    return null
  }
  return {
    userId: user.user_id,
    fullName: user.full_name ?? '',
    email: user.email ?? '',
    role: 'patient',
    diabetesType: user.diabetes_type ?? null,
    age: user.age ?? null,
    heightCm: user.height_cm ?? null,
    weightKg: user.weight_kg ?? null,
    currentGlucoseMgDl: user.current_glucose_mg_dl ?? null,
    targetGlucoseMgDl: user.target_glucose_mg_dl ?? null,
    profilePhotoUrl: resolveMediaUrl(
      user.profile_photo_url ?? user.profile_photo ?? null,
      user.profile_pic ?? null,
    ),
    isProfileCompleted: Boolean(user.is_profile_completed ?? user.diabetes_type),
  }
}

export const authRepository = {
  async login(request: LoginRequest): Promise<RepoResult<ApiResponse<UserData>>> {
    return runRepoTask(async () => {
      const result = await authApi.login(request)
      if (result.data) {
        const session = mapUserDataToSession(result.data)
        if (session) {
          sessionManager.setAppUnlocked(true)
          sessionManager.saveUserSession(session)
        }
      }
      return result
    }, 'Login failed. Please verify your email and password.')
  },

  async register(request: RegisterRequest): Promise<RepoResult<ApiResponse<UserData>>> {
    return runRepoTask(async () => {
      const result = await authApi.signup(request)
      if (result.data) {
        const session = mapUserDataToSession(result.data)
        if (session) {
          sessionManager.setAppUnlocked(true)
          sessionManager.saveUserSession(session)
        }
      }
      return result
    }, 'Registration failed. Please check your inputs and try again.')
  },

  async forgotPassword(request: ForgotPasswordRequest): Promise<RepoResult<string>> {
    return runRepoTask(async () => {
      const result = await authApi.forgotPassword(request)
      return result.message || 'Password updated successfully.'
    }, 'Unable to reset password.')
  },

  async logout(clearLocal = true): Promise<RepoResult<string>> {
    try {
      const response = await authApi.logout()
      return { ok: true, data: response.message || 'Logged out successfully.' }
    } catch {
      return { ok: true, data: 'Logged out locally.' }
    } finally {
      if (clearLocal) {
        sessionManager.clearSession(null)
      }
    }
  },
}

import { profileApi } from '@/data/api/profileApi'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  FoodPreferencesData,
  HealthPreferencesData,
  HealthPreferencesRequest,
  PatientDetailsRequest,
  ProfileData,
  UpdateFoodPreferencesRequest,
  UpdateProfileRequest,
  UploadProfilePhotoData,
} from '@/data/models/profile'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'
import { resolveMediaUrl } from '@/utilities/mediaUrl'

function hydrateProfileMedia(profile: ProfileData): ProfileData {
  return {
    ...profile,
    profile_photo_url: resolveMediaUrl(
      profile.profile_photo_url ?? profile.profile_photo ?? null,
      profile.profile_pic ?? null,
    ),
  }
}

export const profileRepository = {
  async getProfile(signal?: AbortSignal): Promise<RepoResult<ProfileData>> {
    return runRepoTask(async () => {
      const res = await profileApi.getProfile(signal)
      if (!res.data) throw new Error('Profile payload empty.')
      const hydrated = hydrateProfileMedia(res.data)
      sessionManager.patchUserSession({
        fullName: hydrated.full_name,
        email: hydrated.email,
        diabetesType: hydrated.diabetes_type,
        age: hydrated.age ?? null,
        heightCm: hydrated.height_cm ?? null,
        weightKg: hydrated.weight_kg ?? null,
        currentGlucoseMgDl: hydrated.current_glucose_mg_dl ?? null,
        targetGlucoseMgDl: hydrated.target_glucose_mg_dl ?? null,
        profilePhotoUrl: hydrated.profile_photo_url ?? null,
        isProfileCompleted: Boolean(hydrated.diabetes_type),
      })
      return hydrated
    }, 'Failed to load profile.')
  },

  async getFullProfile(signal?: AbortSignal): Promise<RepoResult<ProfileData>> {
    return runRepoTask(async () => {
      const res = await profileApi.getFullProfile(signal)
      if (!res.data) throw new Error('Full profile payload empty.')
      return hydrateProfileMedia(res.data)
    }, 'Failed to load full profile.')
  },

  async updateProfile(request: UpdateProfileRequest): Promise<RepoResult<ProfileData>> {
    return runRepoTask(async () => {
      const res = await profileApi.updateProfile(request)
      if (!res.data) throw new Error('Failed to update profile.')
      const hydrated = hydrateProfileMedia(res.data)
      sessionManager.patchUserSession({
        fullName: hydrated.full_name,
        email: hydrated.email,
        diabetesType: hydrated.diabetes_type,
        age: hydrated.age ?? null,
        heightCm: hydrated.height_cm ?? null,
        weightKg: hydrated.weight_kg ?? null,
        profilePhotoUrl: hydrated.profile_photo_url ?? null,
      })
      return hydrated
    }, 'Failed to update profile.')
  },

  async savePatientDetails(request: PatientDetailsRequest): Promise<RepoResult<ProfileData>> {
    return runRepoTask(async () => {
      const res = await profileApi.savePatientDetails(request)
      if (!res.data) throw new Error('Failed to save patient details.')
      const hydrated = hydrateProfileMedia(res.data)
      sessionManager.patchUserSession({
        diabetesType: hydrated.diabetes_type,
        age: hydrated.age ?? null,
        heightCm: hydrated.height_cm ?? null,
        weightKg: hydrated.weight_kg ?? null,
        currentGlucoseMgDl: hydrated.current_glucose_mg_dl ?? null,
        targetGlucoseMgDl: hydrated.target_glucose_mg_dl ?? null,
        isProfileCompleted: true,
      })
      return hydrated
    }, 'Failed to save patient details.')
  },

  async getHealthPreferences(signal?: AbortSignal): Promise<RepoResult<HealthPreferencesData>> {
    return runRepoTask(async () => {
      const res = await profileApi.getHealthPreferences(signal)
      if (!res.data) throw new Error('Failed to load health preferences.')
      return res.data
    }, 'Failed to load health preferences.')
  },

  async saveHealthPreferences(
    request: HealthPreferencesRequest,
  ): Promise<RepoResult<HealthPreferencesData>> {
    return runRepoTask(async () => {
      const res = await profileApi.saveHealthPreferences(request)
      return (
        res.data ?? {
          health_focus: request.health_focus ?? 'Glucose Control',
          blood_group: request.blood_group ?? 'O+',
          dietary_preferences: request.dietary_preferences,
          allergies: request.allergies,
          activity_level: request.activity_level ?? 'Moderate',
          is_configured: true,
        }
      )
    }, 'Failed to save health preferences.')
  },

  async getFoodPreferences(signal?: AbortSignal): Promise<RepoResult<FoodPreferencesData>> {
    return runRepoTask(async () => {
      const res = await profileApi.getFoodPreferences(signal)
      if (!res.data) throw new Error('Failed to load food preferences.')
      return res.data
    }, 'Failed to load food preferences.')
  },

  async saveFoodPreferences(
    request: UpdateFoodPreferencesRequest,
  ): Promise<RepoResult<FoodPreferencesData>> {
    return runRepoTask(async () => {
      const res = await profileApi.saveFoodPreferences(request)
      if (!res.data) throw new Error('Failed to save food preferences.')
      return res.data
    }, 'Failed to save food preferences.')
  },

  async uploadProfilePhoto(
    file: File | Blob,
    options?: { userId?: number; fileName?: string; onProgress?: (percent: number) => void },
  ): Promise<RepoResult<UploadProfilePhotoData>> {
    return runRepoTask(async () => {
      const resolvedUserId = options?.userId ?? sessionManager.getUserId() ?? undefined
      const res = await profileApi.uploadProfilePhoto(file, {
        ...options,
        userId: resolvedUserId,
      })
      const payload = res.data ?? {}
      const resolvedUrl = resolveMediaUrl(
        payload.profile_photo_url ?? payload.photo_url ?? payload.profile_photo ?? payload.photo_path,
        payload.profile_pic,
      )
      sessionManager.patchUserSession({ profilePhotoUrl: resolvedUrl })
      return {
        ...payload,
        profile_photo_url: resolvedUrl,
      }
    }, 'Failed to upload profile photo.')
  },

  async removeProfilePhoto(userId?: number): Promise<RepoResult<void>> {
    return runRepoTask(async () => {
      const resolvedUserId = userId ?? sessionManager.getUserId()
      if (!resolvedUserId) throw new Error('User not signed in.')
      await profileApi.removeProfilePhoto(resolvedUserId)
      sessionManager.patchUserSession({ profilePhotoUrl: null })
    }, 'Failed to remove profile photo.')
  },
}

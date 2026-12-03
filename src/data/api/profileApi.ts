import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type {
  FoodPreferencesData,
  HealthPreferencesData,
  HealthPreferencesRequest,
  PatientDetailsRequest,
  ProfileData,
  RemoveProfilePhotoRequest,
  UpdateFoodPreferencesRequest,
  UpdateProfilePicRequest,
  UpdateProfileRequest,
  UploadProfilePhotoData,
} from '@/data/models/profile'
import type { ApiResponse } from '@/types/api'

export const profileApi = {
  async getProfile(signal?: AbortSignal): Promise<ApiResponse<ProfileData>> {
    const response = await apiClient.get<ApiResponse<ProfileData>>(
      API_ENDPOINTS.PROFILE.EDIT_PROFILE,
      { signal },
    )
    return unwrapApiResponse(response, 'Failed to load profile.')
  },

  async getFullProfile(signal?: AbortSignal): Promise<ApiResponse<ProfileData>> {
    const response = await apiClient.get<ApiResponse<ProfileData>>(
      API_ENDPOINTS.PROFILE.UPLOAD_PROFILE,
      { signal },
    )
    return unwrapApiResponse(response, 'Failed to load full profile.')
  },

  async updateProfile(request: UpdateProfileRequest): Promise<ApiResponse<ProfileData>> {
    const response = await apiClient.post<ApiResponse<ProfileData>>(
      API_ENDPOINTS.PROFILE.EDIT_PROFILE,
      request,
    )
    return unwrapApiResponse(response, 'Failed to update profile.')
  },

  async getPatientDetails(signal?: AbortSignal): Promise<ApiResponse<ProfileData>> {
    const response = await apiClient.get<ApiResponse<ProfileData>>(
      API_ENDPOINTS.PROFILE.PATIENT_DETAILS,
      { signal },
    )
    return unwrapApiResponse(response, 'Failed to load patient details.')
  },

  async savePatientDetails(request: PatientDetailsRequest): Promise<ApiResponse<ProfileData>> {
    const response = await apiClient.post<ApiResponse<ProfileData>>(
      API_ENDPOINTS.PROFILE.PATIENT_DETAILS,
      request,
    )
    return unwrapApiResponse(response, 'Failed to save patient details.')
  },

  async getHealthPreferences(signal?: AbortSignal): Promise<ApiResponse<HealthPreferencesData>> {
    const response = await apiClient.get<ApiResponse<HealthPreferencesData>>(
      API_ENDPOINTS.PROFILE.HEALTH_PREFERENCES,
      { signal },
    )
    return unwrapApiResponse(response, 'Failed to load health preferences.')
  },

  async saveHealthPreferences(
    request: HealthPreferencesRequest,
  ): Promise<ApiResponse<HealthPreferencesData>> {
    const response = await apiClient.post<ApiResponse<HealthPreferencesData>>(
      API_ENDPOINTS.PROFILE.HEALTH_PREFERENCES,
      request,
    )
    return unwrapApiResponse(response, 'Failed to save health preferences.')
  },

  async getFoodPreferences(signal?: AbortSignal): Promise<ApiResponse<FoodPreferencesData>> {
    const response = await apiClient.get<ApiResponse<FoodPreferencesData>>(
      API_ENDPOINTS.PROFILE.FOOD_PREFERENCES,
      { signal },
    )
    return unwrapApiResponse(response, 'Failed to load food preferences.')
  },

  async saveFoodPreferences(
    request: UpdateFoodPreferencesRequest,
  ): Promise<ApiResponse<FoodPreferencesData>> {
    const response = await apiClient.post<ApiResponse<FoodPreferencesData>>(
      API_ENDPOINTS.PROFILE.FOOD_PREFERENCES,
      request,
    )
    return unwrapApiResponse(response, 'Failed to save food preferences.')
  },

  async uploadProfilePhoto(
    file: File | Blob,
    options?: { userId?: number; fileName?: string; onProgress?: (percent: number) => void },
  ): Promise<ApiResponse<UploadProfilePhotoData>> {
    const formData = new FormData()
    const resolvedName =
      options?.fileName || (file instanceof File ? file.name : 'profile_photo.jpg')
    formData.append('profile_photo', file, resolvedName)
    if (options?.userId && options.userId > 0) {
      formData.append('user_id', String(options.userId))
    }

    const response = await apiClient.post<ApiResponse<UploadProfilePhotoData>>(
      API_ENDPOINTS.PROFILE.UPLOAD_PROFILE,
      formData,
      {
        params: options?.userId ? { user_id: options.userId } : undefined,
        onUploadProgress: (evt) => {
          if (options?.onProgress && evt.total && evt.total > 0) {
            options.onProgress(Math.round((evt.loaded / evt.total) * 100))
          }
        },
      },
    )
    return unwrapApiResponse(response, 'Failed to upload profile photo.')
  },

  async updateProfilePic(
    request: UpdateProfilePicRequest,
  ): Promise<ApiResponse<UploadProfilePhotoData>> {
    const response = await apiClient.post<ApiResponse<UploadProfilePhotoData>>(
      API_ENDPOINTS.PROFILE.UPDATE_PROFILE_PIC,
      request,
    )
    return unwrapApiResponse(response, 'Failed to update profile picture.')
  },

  async removeProfilePhoto(userId: number): Promise<ApiResponse<UploadProfilePhotoData>> {
    const payload: RemoveProfilePhotoRequest = {
      user_id: userId,
      action: 'remove',
      remove_photo: true,
    }
    const response = await apiClient.post<ApiResponse<UploadProfilePhotoData>>(
      API_ENDPOINTS.PROFILE.UPLOAD_PROFILE,
      payload,
    )
    return unwrapApiResponse(response, 'Failed to remove profile photo.')
  },
}

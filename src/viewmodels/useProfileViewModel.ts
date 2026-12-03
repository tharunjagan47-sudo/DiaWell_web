import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  FoodPreferencesData,
  HealthPreferencesData,
  HealthPreferencesRequest,
  PatientDetailsRequest,
  ProfileData,
  UpdateFoodPreferencesRequest,
  UpdateProfileRequest,
} from '@/data/models/profile'
import { profileRepository } from '@/data/repository/profileRepository'
import { emitDomainEvent } from '@/viewmodels/viewModelUtils'

export interface ProfileUiState {
  isLoading: boolean
  isSaving: boolean
  isSuccess: boolean
  isUploadingPhoto: boolean
  uploadProgress: number
  profile: ProfileData | null
  healthPreferences: HealthPreferencesData | null
  foodPreferences: FoodPreferencesData | null
  uploadedPhotoUrl: string | null
  successMessage: string | null
  errorMessage: string | null
}

const INITIAL_PROFILE_STATE: ProfileUiState = {
  isLoading: false,
  isSaving: false,
  isSuccess: false,
  isUploadingPhoto: false,
  uploadProgress: 0,
  profile: null,
  healthPreferences: null,
  foodPreferences: null,
  uploadedPhotoUrl: null,
  successMessage: null,
  errorMessage: null,
}

export function useProfileViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true
  const [uiState, setUiState] = useState<ProfileUiState>(INITIAL_PROFILE_STATE)
  const abortRef = useRef<AbortController | null>(null)

  const loadProfile = useCallback(async (full = false): Promise<ProfileData | null> => {
    if (!sessionManager.isLoggedIn() || !sessionManager.getUserId()) {
      return null
    }
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setUiState((prev) => ({
      ...prev,
      isLoading: prev.profile === null,
      errorMessage: null,
    }))

    const result = full
      ? await profileRepository.getFullProfile(controller.signal)
      : await profileRepository.getProfile(controller.signal)

    if (controller.signal.aborted) {
      return null
    }

    if (!result.ok) {
      setUiState((prev) => ({
        ...prev,
        isLoading: false,
        errorMessage: result.error,
      }))
      return null
    }

    setUiState((prev) => ({
      ...prev,
      isLoading: false,
      profile: result.data,
      healthPreferences: result.data.health_preferences ?? prev.healthPreferences,
      foodPreferences: result.data.food_preferences ?? prev.foodPreferences,
      uploadedPhotoUrl: result.data.profile_photo_url ?? prev.uploadedPhotoUrl,
      errorMessage: null,
    }))
    return result.data
  }, [])

  useEffect(() => {
    if (!autoLoad || !sessionManager.isLoggedIn() || !sessionManager.getUserId()) {
      return
    }
    const timer = window.setTimeout(() => {
      void loadProfile(false)
    }, 0)
    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [autoLoad, loadProfile])

  const updateProfile = useCallback(async (request: UpdateProfileRequest): Promise<boolean> => {
    setUiState((prev) => ({
      ...prev,
      isSaving: true,
      isSuccess: false,
      errorMessage: null,
      successMessage: null,
    }))

    const result = await profileRepository.updateProfile(request)
    if (!result.ok) {
      setUiState((prev) => ({
        ...prev,
        isSaving: false,
        isSuccess: false,
        errorMessage: result.error,
      }))
      return false
    }

    setUiState((prev) => ({
      ...prev,
      isSaving: false,
      isSuccess: true,
      profile: result.data,
      uploadedPhotoUrl: result.data.profile_photo_url ?? prev.uploadedPhotoUrl,
      successMessage: 'Profile updated successfully.',
      errorMessage: null,
    }))
    emitDomainEvent('profile:changed')
    return true
  }, [])

  const savePatientDetails = useCallback(async (request: PatientDetailsRequest): Promise<boolean> => {
    setUiState((prev) => ({
      ...prev,
      isSaving: true,
      isSuccess: false,
      errorMessage: null,
      successMessage: null,
    }))

    const result = await profileRepository.savePatientDetails(request)
    if (!result.ok) {
      setUiState((prev) => ({
        ...prev,
        isSaving: false,
        isSuccess: false,
        errorMessage: result.error,
      }))
      return false
    }

    setUiState((prev) => ({
      ...prev,
      isSaving: false,
      isSuccess: true,
      profile: result.data,
      successMessage: 'Patient clinical details saved.',
      errorMessage: null,
    }))
    emitDomainEvent('profile:changed')
    return true
  }, [])

  const loadHealthPreferences = useCallback(async (): Promise<HealthPreferencesData | null> => {
    setUiState((prev) => ({ ...prev, isLoading: true, errorMessage: null }))
    const result = await profileRepository.getHealthPreferences()
    if (!result.ok) {
      setUiState((prev) => ({ ...prev, isLoading: false, errorMessage: result.error }))
      return null
    }
    setUiState((prev) => ({
      ...prev,
      isLoading: false,
      healthPreferences: result.data,
      errorMessage: null,
    }))
    return result.data
  }, [])

  const saveHealthPreferences = useCallback(
    async (request: HealthPreferencesRequest): Promise<boolean> => {
      setUiState((prev) => ({
        ...prev,
        isSaving: true,
        isSuccess: false,
        errorMessage: null,
        successMessage: null,
      }))
      const result = await profileRepository.saveHealthPreferences(request)
      if (!result.ok) {
        setUiState((prev) => ({
          ...prev,
          isSaving: false,
          isSuccess: false,
          errorMessage: result.error,
        }))
        return false
      }
      setUiState((prev) => ({
        ...prev,
        isSaving: false,
        isSuccess: true,
        healthPreferences: result.data,
        successMessage: 'Health preferences saved.',
        errorMessage: null,
      }))
      emitDomainEvent('profile:changed')
      return true
    },
    [],
  )

  const loadFoodPreferences = useCallback(async (): Promise<FoodPreferencesData | null> => {
    setUiState((prev) => ({ ...prev, isLoading: true, errorMessage: null }))
    const result = await profileRepository.getFoodPreferences()
    if (!result.ok) {
      setUiState((prev) => ({ ...prev, isLoading: false, errorMessage: result.error }))
      return null
    }
    setUiState((prev) => ({
      ...prev,
      isLoading: false,
      foodPreferences: result.data,
      errorMessage: null,
    }))
    return result.data
  }, [])

  const saveFoodPreferences = useCallback(
    async (request: UpdateFoodPreferencesRequest): Promise<boolean> => {
      setUiState((prev) => ({
        ...prev,
        isSaving: true,
        isSuccess: false,
        errorMessage: null,
        successMessage: null,
      }))
      const result = await profileRepository.saveFoodPreferences(request)
      if (!result.ok) {
        setUiState((prev) => ({
          ...prev,
          isSaving: false,
          isSuccess: false,
          errorMessage: result.error,
        }))
        return false
      }
      setUiState((prev) => ({
        ...prev,
        isSaving: false,
        isSuccess: true,
        foodPreferences: result.data,
        successMessage: 'Food preferences saved.',
        errorMessage: null,
      }))
      emitDomainEvent('profile:changed')
      emitDomainEvent('diet:changed')
      return true
    },
    [],
  )

  const uploadProfilePhoto = useCallback(async (file: File | Blob, fileName?: string): Promise<boolean> => {
    setUiState((prev) => ({
      ...prev,
      isUploadingPhoto: true,
      uploadProgress: 0,
      errorMessage: null,
      successMessage: null,
    }))

    const result = await profileRepository.uploadProfilePhoto(file, {
      fileName,
      onProgress: (percent) => {
        setUiState((prev) => ({ ...prev, uploadProgress: percent }))
      },
    })

    if (!result.ok) {
      setUiState((prev) => ({
        ...prev,
        isUploadingPhoto: false,
        errorMessage: result.error,
      }))
      return false
    }

    const nextUrl = result.data.profile_photo_url ?? null
    setUiState((prev) => ({
      ...prev,
      isUploadingPhoto: false,
      uploadProgress: 100,
      uploadedPhotoUrl: nextUrl,
      profile: prev.profile ? { ...prev.profile, profile_photo_url: nextUrl } : prev.profile,
      successMessage: 'Profile photo updated.',
      errorMessage: null,
    }))
    emitDomainEvent('profile:changed')
    return true
  }, [])

  const removeProfilePhoto = useCallback(async (): Promise<boolean> => {
    setUiState((prev) => ({ ...prev, isUploadingPhoto: true, errorMessage: null }))
    const result = await profileRepository.removeProfilePhoto()
    if (!result.ok) {
      setUiState((prev) => ({ ...prev, isUploadingPhoto: false, errorMessage: result.error }))
      return false
    }
    setUiState((prev) => ({
      ...prev,
      isUploadingPhoto: false,
      uploadedPhotoUrl: null,
      profile: prev.profile
        ? { ...prev.profile, profile_photo_url: null, profile_photo: null, profile_pic: null }
        : prev.profile,
      successMessage: 'Profile photo removed.',
    }))
    emitDomainEvent('profile:changed')
    return true
  }, [])

  const clearStatus = useCallback(() => {
    setUiState((prev) => ({
      ...prev,
      isSuccess: false,
      errorMessage: null,
      successMessage: null,
    }))
  }, [])

  return {
    uiState,
    loadProfile,
    updateProfile,
    savePatientDetails,
    loadHealthPreferences,
    saveHealthPreferences,
    loadFoodPreferences,
    saveFoodPreferences,
    uploadProfilePhoto,
    removeProfilePhoto,
    clearStatus,
  }
}

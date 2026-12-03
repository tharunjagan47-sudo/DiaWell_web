import { useCallback, useEffect, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type { UserData } from '@/data/models/auth'
import { authRepository } from '@/data/repository/authRepository'
import { isValidEmailAddress } from '@/viewmodels/viewModelUtils'

export interface AuthUiState {
  isLoading: boolean
  isSuccess: boolean
  errorMessage: string | null
  successMessage: string | null
  user: UserData | null
  token: string | null
  nextScreen: string | null
}

const INITIAL_AUTH_STATE: AuthUiState = {
  isLoading: false,
  isSuccess: false,
  errorMessage: null,
  successMessage: null,
  user: null,
  token: null,
  nextScreen: null,
}

export function useAuthViewModel() {
  const [uiState, setUiState] = useState<AuthUiState>(() => {
    const expiredReason = sessionManager.consumeSessionExpiredReason()
    return {
      ...INITIAL_AUTH_STATE,
      errorMessage: expiredReason,
    }
  })

  useEffect(() => {
    return sessionManager.subscribe((event) => {
      if (event.type === 'expired' && event.reason) {
        setUiState((prev) => ({ ...prev, errorMessage: event.reason ?? null }))
      }
    })
  }, [])

  const resetState = useCallback(() => {
    setUiState(INITIAL_AUTH_STATE)
  }, [])

  const clearError = useCallback(() => {
    setUiState((prev) => ({ ...prev, errorMessage: null }))
  }, [])

  const clearMessages = useCallback(() => {
    setUiState((prev) => ({ ...prev, errorMessage: null, successMessage: null }))
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (!trimmedEmail) {
      setUiState((prev) => ({ ...prev, errorMessage: 'Please enter your email address.' }))
      return false
    }
    if (!isValidEmailAddress(trimmedEmail)) {
      setUiState((prev) => ({ ...prev, errorMessage: 'Please enter a valid email address.' }))
      return false
    }
    if (!trimmedPassword) {
      setUiState((prev) => ({ ...prev, errorMessage: 'Please enter your password.' }))
      return false
    }

    setUiState((prev) => ({
      ...prev,
      isLoading: true,
      isSuccess: false,
      errorMessage: null,
      successMessage: null,
    }))

    const result = await authRepository.login({
      email: trimmedEmail,
      password: trimmedPassword,
    })

    if (!result.ok) {
      setUiState((prev) => ({
        ...prev,
        isLoading: false,
        isSuccess: false,
        errorMessage: result.error,
      }))
      return false
    }

    const userData = result.data.data ?? null
    const nextScreen =
      userData?.next_screen ??
      (userData?.is_profile_completed ? 'home' : 'patient_profile')

    setUiState({
      isLoading: false,
      isSuccess: true,
      errorMessage: null,
      successMessage: result.data.message || 'Welcome back to DiaWell.',
      user: userData,
      token: userData?.token ?? (userData?.user_id ? String(userData.user_id) : null),
      nextScreen,
    })
    return true
  }, [])

  const register = useCallback(
    async (
      fullName: string,
      email: string,
      password: string,
      confirmPassword?: string,
    ): Promise<boolean> => {
      const trimmedName = fullName.trim()
      const trimmedEmail = email.trim()
      const trimmedPassword = password.trim()
      const trimmedConfirm = confirmPassword?.trim()

      if (!trimmedName) {
        setUiState((prev) => ({ ...prev, errorMessage: 'Please enter your full name.' }))
        return false
      }
      if (!trimmedEmail) {
        setUiState((prev) => ({ ...prev, errorMessage: 'Please enter your email address.' }))
        return false
      }
      if (!isValidEmailAddress(trimmedEmail)) {
        setUiState((prev) => ({ ...prev, errorMessage: 'Please enter a valid email address.' }))
        return false
      }
      if (!trimmedPassword) {
        setUiState((prev) => ({ ...prev, errorMessage: 'Please enter a password.' }))
        return false
      }
      if (trimmedPassword.length < 8) {
        setUiState((prev) => ({
          ...prev,
          errorMessage: 'Password must be at least 8 characters long.',
        }))
        return false
      }
      if (trimmedConfirm !== undefined && trimmedPassword !== trimmedConfirm) {
        setUiState((prev) => ({ ...prev, errorMessage: 'Passwords do not match.' }))
        return false
      }

      setUiState((prev) => ({
        ...prev,
        isLoading: true,
        isSuccess: false,
        errorMessage: null,
        successMessage: null,
      }))

      const result = await authRepository.register({
        full_name: trimmedName,
        email: trimmedEmail,
        password: trimmedPassword,
        confirm_password: trimmedConfirm ?? trimmedPassword,
      })

      if (!result.ok) {
        setUiState((prev) => ({
          ...prev,
          isLoading: false,
          isSuccess: false,
          errorMessage: result.error,
        }))
        return false
      }

      const userData = result.data.data ?? null
      setUiState({
        isLoading: false,
        isSuccess: true,
        errorMessage: null,
        successMessage: result.data.message || 'Account created successfully.',
        user: userData,
        token: userData?.token ?? (userData?.user_id ? String(userData.user_id) : null),
        nextScreen: userData?.next_screen ?? 'patient_profile',
      })
      return true
    },
    [],
  )

  const forgotPassword = useCallback(
    async (email: string, newPassword: string, confirmNewPassword: string): Promise<boolean> => {
      const trimmedEmail = email.trim()
      if (!trimmedEmail || !isValidEmailAddress(trimmedEmail)) {
        setUiState((prev) => ({ ...prev, errorMessage: 'Please enter a valid email address.' }))
        return false
      }
      if (newPassword.trim().length < 8) {
        setUiState((prev) => ({
          ...prev,
          errorMessage: 'New password must be at least 8 characters long.',
        }))
        return false
      }
      if (newPassword !== confirmNewPassword) {
        setUiState((prev) => ({ ...prev, errorMessage: 'Passwords do not match.' }))
        return false
      }

      setUiState((prev) => ({
        ...prev,
        isLoading: true,
        isSuccess: false,
        errorMessage: null,
        successMessage: null,
      }))

      const result = await authRepository.forgotPassword({
        email: trimmedEmail,
        new_password: newPassword,
        confirm_new_password: confirmNewPassword,
      })

      if (!result.ok) {
        setUiState((prev) => ({
          ...prev,
          isLoading: false,
          isSuccess: false,
          errorMessage: result.error,
        }))
        return false
      }

      setUiState((prev) => ({
        ...prev,
        isLoading: false,
        isSuccess: true,
        errorMessage: null,
        successMessage: result.data,
      }))
      return true
    },
    [],
  )

  const logout = useCallback(async (): Promise<void> => {
    setUiState((prev) => ({ ...prev, isLoading: true }))
    await authRepository.logout(true)
    setUiState(INITIAL_AUTH_STATE)
  }, [])

  return {
    uiState,
    login,
    register,
    forgotPassword,
    logout,
    clearError,
    clearMessages,
    resetState,
  }
}

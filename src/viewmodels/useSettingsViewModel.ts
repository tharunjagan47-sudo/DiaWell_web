import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  ExportRecordsData,
  UpdateNotificationPreferencesRequest,
} from '@/data/models/settings'
import { settingsRepository } from '@/data/repository/settingsRepository'
import { emitDomainEvent } from '@/viewmodels/viewModelUtils'

export interface NotificationPrefsUiState {
  isLoading: boolean
  isSaving: boolean
  medicationReminders: boolean
  mealLoggingReminders: boolean
  glucoseCheckins: boolean
  weeklyReportAlerts: boolean
  isSuccess: boolean
  errorMessage: string | null
}

export interface PrivacySecurityUiState {
  appLock: boolean
}

export interface ChangePasswordUiState {
  isSubmitting: boolean
  isSuccess: boolean
  successMessage: string | null
  errorMessage: string | null
}

export interface ExportRecordsUiState {
  isLoading: boolean
  selectedRange: string
  exportedData: ExportRecordsData | null
  errorMessage: string | null
}

export interface AccountActionUiState {
  isProcessing: boolean
  isDeleted: boolean
  successMessage: string | null
  errorMessage: string | null
}

export function useSettingsViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true

  const [prefsState, setPrefsState] = useState<NotificationPrefsUiState>({
    isLoading: false,
    isSaving: false,
    medicationReminders: true,
    mealLoggingReminders: true,
    glucoseCheckins: true,
    weeklyReportAlerts: true,
    isSuccess: false,
    errorMessage: null,
  })

  const [privacyState, setPrivacyState] = useState<PrivacySecurityUiState>(() => ({
    appLock: sessionManager.isAppLockEnabled(),
  }))

  const [passwordState, setPasswordState] = useState<ChangePasswordUiState>({
    isSubmitting: false,
    isSuccess: false,
    successMessage: null,
    errorMessage: null,
  })

  const [exportState, setExportState] = useState<ExportRecordsUiState>({
    isLoading: false,
    selectedRange: '30',
    exportedData: null,
    errorMessage: null,
  })

  const [accountState, setAccountState] = useState<AccountActionUiState>({
    isProcessing: false,
    isDeleted: false,
    successMessage: null,
    errorMessage: null,
  })

  const abortRef = useRef<AbortController | null>(null)

  const loadNotificationPreferences = useCallback(async (): Promise<void> => {
    if (!sessionManager.isLoggedIn()) return
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setPrefsState((prev) => ({ ...prev, isLoading: true, errorMessage: null }))
    const result = await settingsRepository.getNotificationPreferences(controller.signal)
    if (controller.signal.aborted) return

    if (!result.ok) {
      setPrefsState((prev) => ({ ...prev, isLoading: false, errorMessage: result.error }))
      return
    }

    setPrefsState((prev) => ({
      ...prev,
      isLoading: false,
      medicationReminders: result.data.medication_reminders,
      mealLoggingReminders: result.data.meal_logging_reminders,
      glucoseCheckins: result.data.glucose_checkins,
      weeklyReportAlerts: result.data.weekly_report_alerts,
      errorMessage: null,
    }))
  }, [])

  useEffect(() => {
    if (!autoLoad || !sessionManager.isLoggedIn()) return
    const timer = window.setTimeout(() => {
      void loadNotificationPreferences()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [autoLoad, loadNotificationPreferences])

  const saveNotificationPreferences = useCallback(
    async (request: UpdateNotificationPreferencesRequest): Promise<boolean> => {
      setPrefsState((prev) => ({
        ...prev,
        isSaving: true,
        isSuccess: false,
        errorMessage: null,
      }))

      const result = await settingsRepository.updateNotificationPreferences(request)
      if (!result.ok) {
        setPrefsState((prev) => ({
          ...prev,
          isSaving: false,
          isSuccess: false,
          errorMessage: result.error,
        }))
        return false
      }

      setPrefsState({
        isLoading: false,
        isSaving: false,
        medicationReminders: result.data.medication_reminders,
        mealLoggingReminders: result.data.meal_logging_reminders,
        glucoseCheckins: result.data.glucose_checkins,
        weeklyReportAlerts: result.data.weekly_report_alerts,
        isSuccess: true,
        errorMessage: null,
      })
      return true
    },
    [],
  )

  const setAppLockEnabled = useCallback((enabled: boolean, pin?: string) => {
    sessionManager.setAppLockEnabled(enabled)
    if (pin && pin.trim().length >= 4) {
      sessionManager.setAppLockPin(pin.trim())
    }
    setPrivacyState({ appLock: enabled })
  }, [])

  const changePassword = useCallback(
    async (
      currentPassword: string,
      newPassword: string,
      confirmPassword: string,
    ): Promise<boolean> => {
      if (!currentPassword.trim()) {
        setPasswordState({
          isSubmitting: false,
          isSuccess: false,
          successMessage: null,
          errorMessage: 'Please enter your current password.',
        })
        return false
      }
      if (newPassword.trim().length < 8) {
        setPasswordState({
          isSubmitting: false,
          isSuccess: false,
          successMessage: null,
          errorMessage: 'New password must be at least 8 characters long.',
        })
        return false
      }
      if (newPassword !== confirmPassword) {
        setPasswordState({
          isSubmitting: false,
          isSuccess: false,
          successMessage: null,
          errorMessage: 'New passwords do not match.',
        })
        return false
      }

      setPasswordState({
        isSubmitting: true,
        isSuccess: false,
        successMessage: null,
        errorMessage: null,
      })

      const result = await settingsRepository.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      })

      if (!result.ok) {
        setPasswordState({
          isSubmitting: false,
          isSuccess: false,
          successMessage: null,
          errorMessage: result.error,
        })
        return false
      }

      setPasswordState({
        isSubmitting: false,
        isSuccess: true,
        successMessage: result.data,
        errorMessage: null,
      })
      return true
    },
    [],
  )

  const exportRecords = useCallback(
    async (range = '30'): Promise<ExportRecordsData | null> => {
      setExportState((prev) => ({
        ...prev,
        isLoading: true,
        selectedRange: range,
        errorMessage: null,
      }))

      const result = await settingsRepository.exportRecords(range)
      if (!result.ok) {
        setExportState((prev) => ({
          ...prev,
          isLoading: false,
          errorMessage: result.error,
        }))
        return null
      }

      setExportState({
        isLoading: false,
        selectedRange: range,
        exportedData: result.data,
        errorMessage: null,
      })
      return result.data
    },
    [],
  )

  const resetUserLogs = useCallback(async (): Promise<boolean> => {
    setAccountState({
      isProcessing: true,
      isDeleted: false,
      successMessage: null,
      errorMessage: null,
    })

    const result = await settingsRepository.resetUserLogs()
    if (!result.ok) {
      setAccountState({
        isProcessing: false,
        isDeleted: false,
        successMessage: null,
        errorMessage: result.error,
      })
      return false
    }

    setAccountState({
      isProcessing: false,
      isDeleted: false,
      successMessage: result.data,
      errorMessage: null,
    })
    emitDomainEvent('glucose:changed')
    emitDomainEvent('diet:changed')
    emitDomainEvent('meds:changed')
    emitDomainEvent('activity:changed')
    return true
  }, [])

  const deleteAccount = useCallback(async (password: string): Promise<boolean> => {
    if (!password.trim()) {
      setAccountState({
        isProcessing: false,
        isDeleted: false,
        successMessage: null,
        errorMessage: 'Please enter your password to confirm account deletion.',
      })
      return false
    }

    setAccountState({
      isProcessing: true,
      isDeleted: false,
      successMessage: null,
      errorMessage: null,
    })

    const result = await settingsRepository.deleteAccount(password)
    if (!result.ok) {
      setAccountState({
        isProcessing: false,
        isDeleted: false,
        successMessage: null,
        errorMessage: result.error,
      })
      return false
    }

    sessionManager.clearSession(null)
    setAccountState({
      isProcessing: false,
      isDeleted: true,
      successMessage: result.data,
      errorMessage: null,
    })
    return true
  }, [])

  return {
    prefsState,
    privacyState,
    passwordState,
    exportState,
    accountState,
    loadNotificationPreferences,
    saveNotificationPreferences,
    setAppLockEnabled,
    changePassword,
    exportRecords,
    resetUserLogs,
    deleteAccount,
  }
}

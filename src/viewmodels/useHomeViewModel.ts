import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type { DashboardData } from '@/data/models/home'
import { homeRepository } from '@/data/repository/homeRepository'
import { subscribeDomainEvent, type DomainEventTopic } from '@/viewmodels/viewModelUtils'

export interface HomeUiState {
  isLoading: boolean
  isRefreshing: boolean
  dashboardData: DashboardData | null
  errorMessage: string | null
}

const REFRESH_TOPICS: DomainEventTopic[] = [
  'meds:changed',
  'glucose:changed',
  'diet:changed',
  'activity:changed',
  'profile:changed',
]

export function useHomeViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true
  const [uiState, setUiState] = useState<HomeUiState>({
    isLoading: false,
    isRefreshing: false,
    dashboardData: null,
    errorMessage: null,
  })
  const abortRef = useRef<AbortController | null>(null)

  const loadDashboard = useCallback(async (isRefresh = false): Promise<DashboardData | null> => {
    const requestUserId = sessionManager.getUserId()
    if (!sessionManager.isLoggedIn() || !requestUserId) {
      setUiState((prev) => ({ ...prev, isLoading: false, isRefreshing: false }))
      return null
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setUiState((prev) => ({
      ...prev,
      isLoading: isRefresh ? prev.isLoading : prev.dashboardData === null,
      isRefreshing: isRefresh,
      errorMessage: null,
    }))

    const result = await homeRepository.getDashboardData(controller.signal)
    if (controller.signal.aborted || sessionManager.getUserId() !== requestUserId) {
      return null
    }

    if (!result.ok) {
      setUiState((prev) => ({
        ...prev,
        isLoading: false,
        isRefreshing: false,
        errorMessage: result.error,
      }))
      return null
    }

    const data = result.data
    if (data.profile) {
      sessionManager.patchUserSession({
        fullName: data.profile.name,
        diabetesType: data.profile.diabetes_type,
        age: data.profile.age ?? undefined,
        profilePhotoUrl: data.profile.photo_url ?? null,
      })
    }

    setUiState({
      isLoading: false,
      isRefreshing: false,
      dashboardData: data,
      errorMessage: null,
    })
    return data
  }, [])

  useEffect(() => {
    if (!autoLoad) return
    const timer = window.setTimeout(() => {
      void loadDashboard(false)
    }, 0)

    const unsubscribers = REFRESH_TOPICS.map((topic) =>
      subscribeDomainEvent(topic, () => {
        void loadDashboard(true)
      }),
    )

    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
      unsubscribers.forEach((unsub) => unsub())
    }
  }, [autoLoad, loadDashboard])

  const clearError = useCallback(() => {
    setUiState((prev) => ({ ...prev, errorMessage: null }))
  }, [])

  return {
    uiState,
    loadDashboard,
    clearError,
  }
}

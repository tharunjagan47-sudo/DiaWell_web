import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  ActivityHistoryItem,
  ActivityHistorySummary,
  ActivityRecommendationItem,
  ActivityUserContext,
  LogActivityRequest,
} from '@/data/models/activity'
import { activityRepository } from '@/data/repository/activityRepository'
import {
  emitDomainEvent,
  formatLocalIsoDate,
  formatTime12h,
} from '@/viewmodels/viewModelUtils'

export interface ActivityTrackingUiState {
  isLoading: boolean
  selectedActivity: string
  recommendations: ActivityRecommendationItem[]
  userContext: ActivityUserContext | null
  safetyGuidance: string | null
  errorMessage: string | null
  isLoggingWorkout: boolean
  isWorkoutLogged: boolean
  showCompletedBanner: boolean
}

export interface ActivityHistoryUiState {
  isLoading: boolean
  selectedFilter: string
  summary: ActivityHistorySummary
  historyRecords: ActivityHistoryItem[]
  errorMessage: string | null
}

const EMPTY_SUMMARY: ActivityHistorySummary = {
  total_workouts: 0,
  total_distance_km: 0,
  total_calories_kcal: 0,
  average_duration_mins: 0,
}

export function useActivityViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true

  const [trackingState, setTrackingState] = useState<ActivityTrackingUiState>({
    isLoading: false,
    selectedActivity: 'Walking',
    recommendations: [],
    userContext: null,
    safetyGuidance: null,
    errorMessage: null,
    isLoggingWorkout: false,
    isWorkoutLogged: false,
    showCompletedBanner: false,
  })

  const [historyState, setHistoryState] = useState<ActivityHistoryUiState>({
    isLoading: false,
    selectedFilter: 'All',
    summary: EMPTY_SUMMARY,
    historyRecords: [],
    errorMessage: null,
  })

  const recsAbortRef = useRef<AbortController | null>(null)
  const historyAbortRef = useRef<AbortController | null>(null)
  const selectedActivityRef = useRef(trackingState.selectedActivity)
  const selectedFilterRef = useRef(historyState.selectedFilter)

  useEffect(() => {
    selectedActivityRef.current = trackingState.selectedActivity
  }, [trackingState.selectedActivity])

  useEffect(() => {
    selectedFilterRef.current = historyState.selectedFilter
  }, [historyState.selectedFilter])

  const activeRecommendation = useMemo(() => {
    return (
      trackingState.recommendations.find(
        (r) => r.activity.toLowerCase() === trackingState.selectedActivity.toLowerCase(),
      ) ??
      trackingState.recommendations[0] ??
      null
    )
  }, [trackingState.recommendations, trackingState.selectedActivity])

  const loadRecommendations = useCallback(
    async (params?: {
      currentGlucose?: number
      fitnessLevel?: string
      preferredActivity?: string
    }): Promise<void> => {
      if (!sessionManager.isLoggedIn()) return
      recsAbortRef.current?.abort()
      const controller = new AbortController()
      recsAbortRef.current = controller

      setTrackingState((prev) => ({
        ...prev,
        isLoading: prev.recommendations.length === 0,
        errorMessage: null,
      }))

      const result = await activityRepository.getRecommendations(params, controller.signal)
      if (controller.signal.aborted) return

      if (!result.ok) {
        setTrackingState((prev) => ({
          ...prev,
          isLoading: false,
          errorMessage: result.error,
        }))
        return
      }

      const recs = result.data.recommendations
      const currentSelected = selectedActivityRef.current
      const defaultSelected = recs.some(
        (item) => item.activity.toLowerCase() === currentSelected.toLowerCase(),
      )
        ? currentSelected
        : (recs[0]?.activity ?? 'Walking')

      setTrackingState((prev) => ({
        ...prev,
        isLoading: false,
        selectedActivity: defaultSelected,
        recommendations: recs,
        userContext: result.data.user_context ?? null,
        safetyGuidance: result.data.safety_guidance ?? null,
        errorMessage: recs.length === 0 && result.data.message ? result.data.message : null,
      }))
    },
    [],
  )

  const loadHistory = useCallback(async (filter?: string): Promise<void> => {
    if (!sessionManager.isLoggedIn()) return
    const targetFilter = filter ?? selectedFilterRef.current

    historyAbortRef.current?.abort()
    const controller = new AbortController()
    historyAbortRef.current = controller

    setHistoryState((prev) => ({
      ...prev,
      isLoading: true,
      selectedFilter: targetFilter,
      errorMessage: null,
    }))

    const result = await activityRepository.getActivityHistory(targetFilter, controller.signal)
    if (controller.signal.aborted) return

    if (!result.ok) {
      setHistoryState((prev) => ({
        ...prev,
        isLoading: false,
        errorMessage: result.error,
      }))
      return
    }

    setHistoryState({
      isLoading: false,
      selectedFilter: targetFilter,
      summary: result.data.summary ?? EMPTY_SUMMARY,
      historyRecords: result.data.workouts,
      errorMessage: null,
    })
  }, [])

  useEffect(() => {
    if (!autoLoad || !sessionManager.isLoggedIn()) return
    const timer = window.setTimeout(() => {
      void loadRecommendations()
      void loadHistory()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      recsAbortRef.current?.abort()
      historyAbortRef.current?.abort()
    }
  }, [autoLoad, loadRecommendations, loadHistory])

  const selectActivity = useCallback((activity: string) => {
    setTrackingState((prev) => ({
      ...prev,
      selectedActivity: activity,
      isWorkoutLogged: false,
      errorMessage: null,
    }))
  }, [])

  const logWorkout = useCallback(
    async (request: LogActivityRequest): Promise<boolean> => {
      if (request.duration_mins <= 0) {
        setTrackingState((prev) => ({
          ...prev,
          errorMessage: 'Duration must be greater than 0 minutes.',
        }))
        return false
      }

      setTrackingState((prev) => ({
        ...prev,
        isLoggingWorkout: true,
        isWorkoutLogged: false,
        errorMessage: null,
      }))

      const result = await activityRepository.logActivity({
        ...request,
        activity_date: request.activity_date ?? formatLocalIsoDate(),
        activity_time: request.activity_time ?? formatTime12h(),
      })

      if (!result.ok) {
        setTrackingState((prev) => ({
          ...prev,
          isLoggingWorkout: false,
          errorMessage: result.error,
        }))
        return false
      }

      setTrackingState((prev) => ({
        ...prev,
        isLoggingWorkout: false,
        isWorkoutLogged: true,
        showCompletedBanner: true,
        errorMessage: null,
      }))
      emitDomainEvent('activity:changed')
      void loadHistory(selectedFilterRef.current)
      return true
    },
    [loadHistory],
  )

  const dismissCompletedBanner = useCallback(() => {
    setTrackingState((prev) => ({ ...prev, showCompletedBanner: false }))
  }, [])

  return {
    trackingState,
    historyState,
    activeRecommendation,
    loadRecommendations,
    loadHistory,
    selectActivity,
    logWorkout,
    dismissCompletedBanner,
  }
}

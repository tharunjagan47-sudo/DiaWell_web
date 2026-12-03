import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type { WeeklyReportData } from '@/data/models/reports'
import { reportsRepository } from '@/data/repository/reportsRepository'

export interface WeeklyReportUiState {
  isLoading: boolean
  isRefreshing: boolean
  selectedEndDate: string | null
  reportData: WeeklyReportData | null
  errorMessage: string | null
}

export function useReportsViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true

  const [uiState, setUiState] = useState<WeeklyReportUiState>({
    isLoading: false,
    isRefreshing: false,
    selectedEndDate: null,
    reportData: null,
    errorMessage: null,
  })

  const abortRef = useRef<AbortController | null>(null)

  const loadWeeklyReport = useCallback(
    async (endDate?: string | null, isRefresh = false): Promise<WeeklyReportData | null> => {
      if (!sessionManager.isLoggedIn()) return null

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setUiState((prev) => ({
        ...prev,
        isLoading: isRefresh ? prev.isLoading : prev.reportData === null,
        isRefreshing: isRefresh,
        selectedEndDate: endDate ?? prev.selectedEndDate,
        errorMessage: null,
      }))

      const result = await reportsRepository.getWeeklyReport(endDate, controller.signal)
      if (controller.signal.aborted) return null

      if (!result.ok) {
        setUiState((prev) => ({
          ...prev,
          isLoading: false,
          isRefreshing: false,
          errorMessage: result.error,
        }))
        return null
      }

      setUiState({
        isLoading: false,
        isRefreshing: false,
        selectedEndDate: result.data.end_date,
        reportData: result.data,
        errorMessage: null,
      })
      return result.data
    },
    [],
  )

  useEffect(() => {
    if (!autoLoad || !sessionManager.isLoggedIn()) return
    const timer = window.setTimeout(() => {
      void loadWeeklyReport(undefined, false)
    }, 0)
    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [autoLoad, loadWeeklyReport])

  return {
    uiState,
    loadWeeklyReport,
  }
}

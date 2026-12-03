import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type { GlucoseDetailsData, GlucoseHistoryData } from '@/data/models/glucose'
import { glucoseRepository } from '@/data/repository/glucoseRepository'
import {
  emitDomainEvent,
  formatLocalIsoDate,
  formatTime12h,
} from '@/viewmodels/viewModelUtils'

export interface GlucoseHistoryUiState {
  isLoading: boolean
  selectedRange: string
  historyData: GlucoseHistoryData | null
  errorMessage: string | null
}

export interface LogGlucoseUiState {
  isLoading: boolean
  isSuccess: boolean
  readingValue: string
  readingType: string
  readingDate: string
  readingTime: string
  notes: string
  errorMessage: string | null
}

export interface ReadingDetailsUiState {
  isLoading: boolean
  isDeleting: boolean
  isDeleted: boolean
  details: GlucoseDetailsData | null
  errorMessage: string | null
}

export function useGlucoseViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true

  const [historyState, setHistoryState] = useState<GlucoseHistoryUiState>({
    isLoading: false,
    selectedRange: '7 days',
    historyData: null,
    errorMessage: null,
  })

  const [logState, setLogState] = useState<LogGlucoseUiState>(() => ({
    isLoading: false,
    isSuccess: false,
    readingValue: '',
    readingType: 'Fasting',
    readingDate: formatLocalIsoDate(),
    readingTime: formatTime12h(),
    notes: '',
    errorMessage: null,
  }))

  const [detailsState, setDetailsState] = useState<ReadingDetailsUiState>({
    isLoading: false,
    isDeleting: false,
    isDeleted: false,
    details: null,
    errorMessage: null,
  })

  const historyAbortRef = useRef<AbortController | null>(null)
  const detailsAbortRef = useRef<AbortController | null>(null)
  const selectedRangeRef = useRef(historyState.selectedRange)

  useEffect(() => {
    selectedRangeRef.current = historyState.selectedRange
  }, [historyState.selectedRange])

  const loadHistory = useCallback(async (range?: string): Promise<GlucoseHistoryData | null> => {
    if (!sessionManager.isLoggedIn()) return null
    const targetRange = range ?? selectedRangeRef.current

    historyAbortRef.current?.abort()
    const controller = new AbortController()
    historyAbortRef.current = controller

    setHistoryState((prev) => ({
      ...prev,
      isLoading: true,
      selectedRange: targetRange,
      errorMessage: null,
    }))

    const result = await glucoseRepository.getGlucoseHistory(targetRange, controller.signal)
    if (controller.signal.aborted) return null

    if (!result.ok) {
      setHistoryState((prev) => ({
        ...prev,
        isLoading: false,
        errorMessage: result.error,
      }))
      return null
    }

    setHistoryState({
      isLoading: false,
      selectedRange: targetRange,
      historyData: result.data,
      errorMessage: null,
    })
    return result.data
  }, [])

  useEffect(() => {
    if (!autoLoad || !sessionManager.isLoggedIn()) return
    const timer = window.setTimeout(() => {
      void loadHistory()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      historyAbortRef.current?.abort()
      detailsAbortRef.current?.abort()
    }
  }, [autoLoad, loadHistory])

  const setLogField = useCallback(
    <K extends keyof Pick<
      LogGlucoseUiState,
      'readingValue' | 'readingType' | 'readingDate' | 'readingTime' | 'notes'
    >>(
      field: K,
      value: LogGlucoseUiState[K],
    ) => {
      setLogState((prev) => ({
        ...prev,
        [field]: value,
        isSuccess: false,
        errorMessage: null,
      }))
    },
    [],
  )

  const logGlucose = useCallback(
    async (override?: Partial<LogGlucoseUiState>): Promise<boolean> => {
      const valueText = (override?.readingValue ?? logState.readingValue).trim()
      const readingType = override?.readingType ?? logState.readingType
      const readingDate = (override?.readingDate ?? logState.readingDate).trim()
      const readingTime = (override?.readingTime ?? logState.readingTime).trim()
      const notes = (override?.notes ?? logState.notes).trim()

      const parsedValue = Number(valueText)
      if (!valueText || Number.isNaN(parsedValue) || parsedValue < 20 || parsedValue > 700) {
        setLogState((prev) => ({
          ...prev,
          errorMessage: 'Please enter a valid glucose reading between 20 and 700 mg/dL.',
        }))
        return false
      }

      setLogState((prev) => ({
        ...prev,
        isLoading: true,
        isSuccess: false,
        errorMessage: null,
      }))

      const result = await glucoseRepository.logGlucose({
        reading_value: parsedValue,
        reading_type: readingType,
        reading_date: readingDate || formatLocalIsoDate(),
        reading_time: readingTime || formatTime12h(),
        notes,
      })

      if (!result.ok) {
        setLogState((prev) => ({
          ...prev,
          isLoading: false,
          isSuccess: false,
          errorMessage: result.error,
        }))
        return false
      }

      sessionManager.patchUserSession({ currentGlucoseMgDl: parsedValue })
      setLogState((prev) => ({
        ...prev,
        isLoading: false,
        isSuccess: true,
        readingValue: '',
        notes: '',
        errorMessage: null,
      }))
      emitDomainEvent('glucose:changed')
      void loadHistory(selectedRangeRef.current)
      return true
    },
    [logState, loadHistory],
  )

  const loadReadingDetails = useCallback(
    async (readingId?: number | null): Promise<GlucoseDetailsData | null> => {
      detailsAbortRef.current?.abort()
      const controller = new AbortController()
      detailsAbortRef.current = controller

      setDetailsState({
        isLoading: true,
        isDeleting: false,
        isDeleted: false,
        details: null,
        errorMessage: null,
      })

      const result = await glucoseRepository.getReadingDetails(readingId, controller.signal)
      if (controller.signal.aborted) return null

      if (!result.ok) {
        setDetailsState((prev) => ({
          ...prev,
          isLoading: false,
          errorMessage: result.error,
        }))
        return null
      }

      setDetailsState({
        isLoading: false,
        isDeleting: false,
        isDeleted: false,
        details: result.data,
        errorMessage: null,
      })
      return result.data
    },
    [],
  )

  const deleteReading = useCallback(
    async (readingId: number): Promise<boolean> => {
      setDetailsState((prev) => ({
        ...prev,
        isDeleting: true,
        isDeleted: false,
        errorMessage: null,
      }))

      const result = await glucoseRepository.deleteReading(readingId)
      if (!result.ok) {
        setDetailsState((prev) => ({
          ...prev,
          isDeleting: false,
          errorMessage: result.error,
        }))
        return false
      }

      setDetailsState((prev) => ({
        ...prev,
        isDeleting: false,
        isDeleted: true,
        errorMessage: null,
      }))
      emitDomainEvent('glucose:changed')
      void loadHistory(selectedRangeRef.current)
      return true
    },
    [loadHistory],
  )

  return {
    historyState,
    logState,
    detailsState,
    loadHistory,
    setLogField,
    logGlucose,
    loadReadingDetails,
    deleteReading,
  }
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  AiRecommendationData,
  DietNutritionSummary,
  FoodDetailsData,
  FoodItem,
  FoodLogItem,
  FoodLogRequest,
  NutritionSummaryData,
  SnapFoodAnalyzeResult,
} from '@/data/models/diet'
import { dietRepository } from '@/data/repository/dietRepository'
import {
  emitDomainEvent,
  formatLocalIsoDate,
  formatRelativeDateLabel,
} from '@/viewmodels/viewModelUtils'

export interface AiRecommendationUiState {
  isLoading: boolean
  isUpdatingInputs: boolean
  data: AiRecommendationData | null
  activeGlucose: number | null
  activeDietPreference: string
  activeHealthFocus: string
  errorMessage: string | null
}

export interface DailyDietExploreUiState {
  isLoading: boolean
  searchQuery: string
  selectedCategory: string
  selectedDietType: string
  meals: FoodItem[]
  errorMessage: string | null
}

export interface FoodDetailsUiState {
  isLoading: boolean
  isLogging: boolean
  details: FoodDetailsData | null
  errorMessage: string | null
}

export interface FoodLogUiState {
  isLoading: boolean
  selectedDate: string
  selectedDateLabel: string
  meals: FoodLogItem[]
  summary: DietNutritionSummary | null
  nutritionSummary: NutritionSummaryData | null
  errorMessage: string | null
}

export interface SnapFoodUiState {
  isAnalyzing: boolean
  isWarmingUp: boolean
  uploadProgress: number
  result: SnapFoodAnalyzeResult | null
  errorMessage: string | null
}

export function useDietViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true

  const [aiState, setAiState] = useState<AiRecommendationUiState>({
    isLoading: false,
    isUpdatingInputs: false,
    data: null,
    activeGlucose: null,
    activeDietPreference: 'Vegetarian',
    activeHealthFocus: 'Glucose Control',
    errorMessage: null,
  })

  const [exploreState, setExploreState] = useState<DailyDietExploreUiState>({
    isLoading: false,
    searchQuery: '',
    selectedCategory: 'All',
    selectedDietType: '',
    meals: [],
    errorMessage: null,
  })

  const [detailsState, setDetailsState] = useState<FoodDetailsUiState>({
    isLoading: false,
    isLogging: false,
    details: null,
    errorMessage: null,
  })

  const [logState, setLogState] = useState<FoodLogUiState>(() => ({
    isLoading: false,
    selectedDate: formatLocalIsoDate(),
    selectedDateLabel: 'Today',
    meals: [],
    summary: null,
    nutritionSummary: null,
    errorMessage: null,
  }))

  const [snapFoodState, setSnapFoodState] = useState<SnapFoodUiState>({
    isAnalyzing: false,
    isWarmingUp: false,
    uploadProgress: 0,
    result: null,
    errorMessage: null,
  })

  const exploreAbortRef = useRef<AbortController | null>(null)
  const detailsAbortRef = useRef<AbortController | null>(null)
  const logAbortRef = useRef<AbortController | null>(null)
  const aiAbortRef = useRef<AbortController | null>(null)
  const snapAbortRef = useRef<AbortController | null>(null)
  const selectedDateRef = useRef(logState.selectedDate)

  useEffect(() => {
    selectedDateRef.current = logState.selectedDate
  }, [logState.selectedDate])

  const filteredMeals = useMemo(() => {
    const query = exploreState.searchQuery.trim().toLowerCase()
    const category = exploreState.selectedCategory
    const seen = new Set<string>()
    return exploreState.meals.filter((item) => {
      const matchesCategory =
        category.toLowerCase() === 'all' ||
        item.category.toLowerCase().includes(category.toLowerCase())
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      if (!matchesCategory || !matchesSearch) return false
      const key = `${item.id}_${item.title.toLowerCase()}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [exploreState.meals, exploreState.searchQuery, exploreState.selectedCategory])

  const logTotals = useMemo(() => {
    return {
      totalCaloriesNum: logState.meals.reduce((acc, m) => acc + (m.calories_num || 0), 0),
      totalCarbsG: Math.round(logState.meals.reduce((acc, m) => acc + (m.carbs_g || 0), 0)),
      totalProteinG: Math.round(logState.meals.reduce((acc, m) => acc + (m.protein_g || 0), 0)),
      totalFatG: Math.round(logState.meals.reduce((acc, m) => acc + (m.fat_g || 0), 0)),
    }
  }, [logState.meals])

  const loadAiRecommendations = useCallback(
    async (params?: {
      limit?: number
      category?: string
      currentGlucose?: number
      dietType?: string
      healthFocus?: string
    }): Promise<AiRecommendationData | null> => {
      if (!sessionManager.isLoggedIn()) return null
      aiAbortRef.current?.abort()
      const controller = new AbortController()
      aiAbortRef.current = controller

      setAiState((prev) => ({
        ...prev,
        isLoading: prev.data === null,
        errorMessage: null,
      }))

      const result = await dietRepository.getAiFoodRecommendations(params, controller.signal)
      if (controller.signal.aborted) return null

      if (!result.ok) {
        setAiState((prev) => ({
          ...prev,
          isLoading: false,
          errorMessage: result.error,
        }))
        return null
      }

      setAiState((prev) => ({
        ...prev,
        isLoading: false,
        data: result.data,
        activeGlucose: result.data.patient_context?.current_glucose_mg_dl ?? prev.activeGlucose,
        activeDietPreference:
          result.data.patient_context?.dietary_preference ?? prev.activeDietPreference,
        activeHealthFocus: result.data.patient_context?.health_focus ?? prev.activeHealthFocus,
        errorMessage: null,
      }))
      return result.data
    },
    [],
  )

  const updateHealthInputsAndRecommend = useCallback(
    async (params: {
      currentGlucose: number
      dietPreference: string
      healthFocus: string
    }): Promise<boolean> => {
      setAiState((prev) => ({
        ...prev,
        isUpdatingInputs: true,
        errorMessage: null,
      }))

      const result = await dietRepository.updateHealthInputsAndRecommend(params)
      if (!result.ok) {
        setAiState((prev) => ({
          ...prev,
          isUpdatingInputs: false,
          errorMessage: result.error,
        }))
        return false
      }

      sessionManager.patchUserSession({ currentGlucoseMgDl: params.currentGlucose })
      setAiState({
        isLoading: false,
        isUpdatingInputs: false,
        data: result.data,
        activeGlucose: params.currentGlucose,
        activeDietPreference: params.dietPreference,
        activeHealthFocus: params.healthFocus,
        errorMessage: null,
      })
      emitDomainEvent('diet:changed')
      return true
    },
    [],
  )

  const exploreFoods = useCallback(
    async (params?: {
      query?: string
      category?: string
      dietType?: string
      limit?: number
      page?: number
    }): Promise<FoodItem[]> => {
      exploreAbortRef.current?.abort()
      const controller = new AbortController()
      exploreAbortRef.current = controller

      setExploreState((prev) => ({
        ...prev,
        isLoading: true,
        searchQuery: params?.query ?? prev.searchQuery,
        selectedCategory: params?.category ?? prev.selectedCategory,
        selectedDietType: params?.dietType ?? prev.selectedDietType,
        errorMessage: null,
      }))

      const result = await dietRepository.exploreFoods(
        {
          query: params?.query,
          category: params?.category && params.category !== 'All' ? params.category : undefined,
          dietType: params?.dietType || undefined,
          limit: params?.limit ?? 100,
          page: params?.page ?? 1,
        },
        controller.signal,
      )

      if (controller.signal.aborted) return []

      if (!result.ok) {
        setExploreState((prev) => ({
          ...prev,
          isLoading: false,
          errorMessage: result.error,
        }))
        return []
      }

      setExploreState((prev) => ({
        ...prev,
        isLoading: false,
        meals: result.data.foods,
        errorMessage: null,
      }))
      return result.data.foods
    },
    [],
  )

  const setExploreFilter = useCallback((patch: { searchQuery?: string; selectedCategory?: string }) => {
    setExploreState((prev) => ({
      ...prev,
      ...patch,
    }))
  }, [])

  const loadFoodDetails = useCallback(
    async (params: {
      foodId?: number | null
      dishName?: string | null
      category?: string | null
    }): Promise<FoodDetailsData | null> => {
      detailsAbortRef.current?.abort()
      const controller = new AbortController()
      detailsAbortRef.current = controller

      setDetailsState((prev) => ({
        ...prev,
        isLoading: true,
        errorMessage: null,
      }))

      const result = await dietRepository.getFoodDetails(params, controller.signal)
      if (controller.signal.aborted) return null

      if (!result.ok) {
        setDetailsState((prev) => ({
          ...prev,
          isLoading: false,
          errorMessage: result.error,
        }))
        return null
      }

      setDetailsState((prev) => ({
        ...prev,
        isLoading: false,
        details: result.data,
        errorMessage: null,
      }))
      return result.data
    },
    [],
  )

  const loadFoodLog = useCallback(async (date?: string): Promise<void> => {
    if (!sessionManager.isLoggedIn()) return
    const targetDate = date ?? selectedDateRef.current

    logAbortRef.current?.abort()
    const controller = new AbortController()
    logAbortRef.current = controller

    setLogState((prev) => ({
      ...prev,
      isLoading: true,
      selectedDate: targetDate,
      selectedDateLabel: formatRelativeDateLabel(new Date(`${targetDate}T12:00:00`)),
      errorMessage: null,
    }))

    const [logResult, summaryResult] = await Promise.all([
      dietRepository.getFoodLog(targetDate, controller.signal),
      dietRepository.getNutritionSummary(targetDate, controller.signal),
    ])

    if (controller.signal.aborted) return

    if (!logResult.ok) {
      setLogState((prev) => ({
        ...prev,
        isLoading: false,
        errorMessage: logResult.error,
      }))
      return
    }

    setLogState((prev) => ({
      ...prev,
      isLoading: false,
      selectedDate: targetDate,
      selectedDateLabel: logResult.data.date_label || prev.selectedDateLabel,
      meals: logResult.data.meals,
      summary: logResult.data.summary,
      nutritionSummary: summaryResult.ok ? summaryResult.data : prev.nutritionSummary,
      errorMessage: null,
    }))
  }, [])

  const logMeal = useCallback(
    async (request: FoodLogRequest): Promise<boolean> => {
      setDetailsState((prev) => ({ ...prev, isLogging: true, errorMessage: null }))
      const result = await dietRepository.logMeal(request)
      if (!result.ok) {
        setDetailsState((prev) => ({ ...prev, isLogging: false, errorMessage: result.error }))
        return false
      }
      setDetailsState((prev) => ({ ...prev, isLogging: false, errorMessage: null }))
      emitDomainEvent('diet:changed')
      void loadFoodLog(request.log_date ?? selectedDateRef.current)
      return true
    },
    [loadFoodLog],
  )

  const deleteMeal = useCallback(
    async (logId: number): Promise<boolean> => {
      setLogState((prev) => ({ ...prev, isLoading: true, errorMessage: null }))
      const result = await dietRepository.deleteMeal(logId)
      if (!result.ok) {
        setLogState((prev) => ({ ...prev, isLoading: false, errorMessage: result.error }))
        return false
      }
      emitDomainEvent('diet:changed')
      await loadFoodLog(selectedDateRef.current)
      return true
    },
    [loadFoodLog],
  )

  const analyzeFoodPhoto = useCallback(
    async (input: {
      file?: File | Blob
      imageBase64?: string
      mealType?: string
    }): Promise<SnapFoodAnalyzeResult | null> => {
      snapAbortRef.current?.abort()
      const controller = new AbortController()
      snapAbortRef.current = controller

      setSnapFoodState({
        isAnalyzing: true,
        isWarmingUp: false,
        uploadProgress: 0,
        result: null,
        errorMessage: null,
      })

      const result = await dietRepository.analyzeFoodPhoto(input, {
        signal: controller.signal,
        onProgress: (percent) => {
          setSnapFoodState((prev) => ({ ...prev, uploadProgress: percent }))
        },
      })

      if (controller.signal.aborted) return null

      if (!result.ok) {
        setSnapFoodState((prev) => ({
          ...prev,
          isAnalyzing: false,
          errorMessage: result.error,
        }))
        return null
      }

      setSnapFoodState({
        isAnalyzing: false,
        isWarmingUp: false,
        uploadProgress: 100,
        result: result.data,
        errorMessage: null,
      })
      return result.data
    },
    [],
  )

  const warmupVisionModel = useCallback(async (): Promise<boolean> => {
    setSnapFoodState((prev) => ({ ...prev, isWarmingUp: true }))
    const result = await dietRepository.warmupVisionModel()
    setSnapFoodState((prev) => ({ ...prev, isWarmingUp: false }))
    return result.ok
  }, [])

  const clearSnapFoodResult = useCallback(() => {
    snapAbortRef.current?.abort()
    setSnapFoodState({
      isAnalyzing: false,
      isWarmingUp: false,
      uploadProgress: 0,
      result: null,
      errorMessage: null,
    })
  }, [])

  useEffect(() => {
    if (!autoLoad) return
    const timer = window.setTimeout(() => {
      void exploreFoods()
      if (sessionManager.isLoggedIn()) {
        void loadFoodLog()
        void loadAiRecommendations()
      }
    }, 0)
    return () => {
      window.clearTimeout(timer)
      exploreAbortRef.current?.abort()
      detailsAbortRef.current?.abort()
      logAbortRef.current?.abort()
      aiAbortRef.current?.abort()
      snapAbortRef.current?.abort()
    }
  }, [autoLoad, exploreFoods, loadFoodLog, loadAiRecommendations])

  return {
    aiState,
    exploreState,
    filteredMeals,
    detailsState,
    logState,
    logTotals,
    snapFoodState,
    loadAiRecommendations,
    updateHealthInputsAndRecommend,
    exploreFoods,
    setExploreFilter,
    loadFoodDetails,
    loadFoodLog,
    logMeal,
    deleteMeal,
    analyzeFoodPhoto,
    warmupVisionModel,
    clearSnapFoodResult,
  }
}

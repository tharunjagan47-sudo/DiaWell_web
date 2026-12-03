import { dietApi } from '@/data/api/dietApi'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  AiRecommendationData,
  FoodDetailsData,
  FoodExploreData,
  FoodLogData,
  FoodLogRequest,
  LoggedMealReceipt,
  NutritionSummaryData,
  SnapFoodAnalyzeResult,
} from '@/data/models/diet'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export const dietRepository = {
  async getAiFoodRecommendations(
    params?: {
      limit?: number
      category?: string
      currentGlucose?: number
      dietType?: string
      healthFocus?: string
    },
    signal?: AbortSignal,
  ): Promise<RepoResult<AiRecommendationData>> {
    return runRepoTask(async () => {
      const res = await dietApi.getAiFoodRecommendations(
        {
          limit: params?.limit,
          category: params?.category,
          current_glucose: params?.currentGlucose,
          diet_type: params?.dietType,
          health_focus: params?.healthFocus,
        },
        signal,
      )
      if (!res.data) throw new Error('No AI food recommendations available.')
      return res.data
    }, 'Failed to fetch AI food recommendations.')
  },

  async updateHealthInputsAndRecommend(params: {
    currentGlucose: number
    dietPreference: string
    healthFocus: string
  }): Promise<RepoResult<AiRecommendationData>> {
    return runRepoTask(async () => {
      const userId = sessionManager.getUserId() ?? undefined
      const res = await dietApi.updateHealthInputsAndRecommend({
        user_id: userId,
        current_glucose: params.currentGlucose,
        dietary_preferences: params.dietPreference,
        health_focus: params.healthFocus,
      })
      if (!res.data) throw new Error('Failed to refresh AI recommendations.')
      return res.data
    }, 'Failed to update health inputs.')
  },

  async exploreFoods(
    params?: { query?: string; category?: string; dietType?: string; limit?: number; page?: number },
    signal?: AbortSignal,
  ): Promise<RepoResult<FoodExploreData>> {
    return runRepoTask(async () => {
      const res = await dietApi.exploreFoods(
        {
          query: params?.query,
          category: params?.category,
          diet_type: params?.dietType,
          limit: params?.limit,
          page: params?.page,
        },
        signal,
      )
      if (!res.data) throw new Error('Food catalog unavailable.')
      return res.data
    }, 'Failed to explore foods.')
  },

  async getFoodDetails(
    params: { foodId?: number | null; dishName?: string | null; category?: string | null },
    signal?: AbortSignal,
  ): Promise<RepoResult<FoodDetailsData>> {
    return runRepoTask(async () => {
      const res = await dietApi.getFoodDetails(
        {
          food_id: params.foodId,
          dish_name: params.dishName,
          category: params.category,
        },
        signal,
      )
      if (!res.data) throw new Error('Food details not found.')
      return res.data
    }, 'Failed to load food details.')
  },

  async getFoodLog(date?: string, signal?: AbortSignal): Promise<RepoResult<FoodLogData>> {
    return runRepoTask(async () => {
      const res = await dietApi.getFoodLog(date, signal)
      if (!res.data) throw new Error('Food log empty.')
      return res.data
    }, 'Failed to load food log.')
  },

  async logMeal(request: FoodLogRequest): Promise<RepoResult<LoggedMealReceipt>> {
    return runRepoTask(async () => {
      const res = await dietApi.logMeal(request)
      if (!res.data) throw new Error('Meal log receipt missing.')
      return res.data
    }, 'Failed to log meal.')
  },

  async deleteMeal(logId: number): Promise<RepoResult<boolean>> {
    return runRepoTask(async () => {
      await dietApi.deleteMeal(logId)
      return true
    }, 'Failed to delete logged meal.')
  },

  async getNutritionSummary(
    date?: string,
    signal?: AbortSignal,
  ): Promise<RepoResult<NutritionSummaryData>> {
    return runRepoTask(async () => {
      const res = await dietApi.getNutritionSummary(date, signal)
      if (!res.data) throw new Error('Nutrition summary unavailable.')
      return res.data
    }, 'Failed to load nutrition summary.')
  },

  async analyzeFoodPhoto(
    input: { file?: File | Blob; imageBase64?: string; mealType?: string },
    options?: { signal?: AbortSignal; onProgress?: (percent: number) => void },
  ): Promise<RepoResult<SnapFoodAnalyzeResult>> {
    return runRepoTask(
      () => dietApi.analyzeFoodImage(input, options),
      'Failed to analyze food photo.',
    )
  },

  async warmupVisionModel(signal?: AbortSignal): Promise<RepoResult<{ status: string }>> {
    return runRepoTask(() => dietApi.warmupFoodVision(signal), 'Vision model warmup failed.')
  },
}

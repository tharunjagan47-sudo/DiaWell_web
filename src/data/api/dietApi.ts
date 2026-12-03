import { ApiError, apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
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
import type { ApiResponse } from '@/types/api'
import { appEnv } from '@/utilities/env'

export const dietApi = {
  async getAiFoodRecommendations(
    params?: {
      limit?: number
      category?: string
      current_glucose?: number
      diet_type?: string
      health_focus?: string
    },
    signal?: AbortSignal,
  ): Promise<ApiResponse<AiRecommendationData>> {
    const response = await apiClient.get<ApiResponse<AiRecommendationData>>(
      API_ENDPOINTS.DIET.AI_RECOMMENDATIONS,
      {
        params: {
          limit: params?.limit ?? 10,
          ...(params?.category && params.category.toLowerCase() !== 'all'
            ? { category: params.category }
            : {}),
          ...(params?.current_glucose !== undefined
            ? { current_glucose: params.current_glucose }
            : {}),
          ...(params?.diet_type ? { diet_type: params.diet_type } : {}),
          ...(params?.health_focus ? { health_focus: params.health_focus } : {}),
        },
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to load food recommendations.')
  },

  async updateHealthInputsAndRecommend(payload: {
    user_id?: number
    current_glucose: number
    dietary_preferences: string | string[]
    health_focus: string
    update_inputs?: boolean
  }): Promise<ApiResponse<AiRecommendationData>> {
    const response = await apiClient.post<ApiResponse<AiRecommendationData>>(
      API_ENDPOINTS.DIET.AI_RECOMMENDATIONS,
      { update_inputs: true, ...payload },
    )
    return unwrapApiResponse(response, 'Failed to update health inputs for recommendations.')
  },

  async exploreFoods(
    params?: { query?: string; category?: string; diet_type?: string; limit?: number; page?: number },
    signal?: AbortSignal,
  ): Promise<ApiResponse<FoodExploreData>> {
    const response = await apiClient.get<ApiResponse<FoodExploreData>>(API_ENDPOINTS.DIET.EXPLORE, {
      params: {
        limit: params?.limit ?? 60,
        page: params?.page ?? 1,
        ...(params?.query?.trim() ? { query: params.query.trim() } : {}),
        ...(params?.category && params.category.toLowerCase() !== 'all'
          ? { category: params.category }
          : {}),
        ...(params?.diet_type?.trim() ? { diet_type: params.diet_type.trim() } : {}),
      },
      signal,
    })
    return unwrapApiResponse(response, 'Failed to explore foods.')
  },

  async getFoodDetails(
    params: { food_id?: number | null; dish_name?: string | null; category?: string | null },
    signal?: AbortSignal,
  ): Promise<ApiResponse<FoodDetailsData>> {
    const response = await apiClient.get<ApiResponse<FoodDetailsData>>(API_ENDPOINTS.DIET.DETAILS, {
      params: {
        ...(params.food_id && params.food_id > 0 ? { food_id: params.food_id } : {}),
        ...(params.dish_name?.trim() ? { dish_name: params.dish_name.trim() } : {}),
        ...(params.category?.trim() ? { category: params.category.trim() } : {}),
      },
      signal,
    })
    return unwrapApiResponse(response, 'Failed to load food details.')
  },

  async getFoodLog(date?: string, signal?: AbortSignal): Promise<ApiResponse<FoodLogData>> {
    const response = await apiClient.get<ApiResponse<FoodLogData>>(API_ENDPOINTS.DIET.LOG, {
      params: date ? { date } : undefined,
      signal,
    })
    return unwrapApiResponse(response, 'Failed to load food log.')
  },

  async logMeal(request: FoodLogRequest): Promise<ApiResponse<LoggedMealReceipt>> {
    const response = await apiClient.post<ApiResponse<LoggedMealReceipt>>(
      API_ENDPOINTS.DIET.LOG,
      request,
    )
    return unwrapApiResponse(response, 'Failed to log meal.')
  },

  async deleteMeal(logId: number): Promise<ApiResponse<{ deleted_log_id: number }>> {
    const response = await apiClient.delete<ApiResponse<{ deleted_log_id: number }>>(
      API_ENDPOINTS.DIET.LOG,
      {
        params: { log_id: logId },
      },
    )
    return unwrapApiResponse(response, 'Failed to delete logged meal.')
  },

  async getNutritionSummary(
    date?: string,
    signal?: AbortSignal,
  ): Promise<ApiResponse<NutritionSummaryData>> {
    const response = await apiClient.get<ApiResponse<NutritionSummaryData>>(
      API_ENDPOINTS.DIET.SUMMARY,
      {
        params: date ? { date } : undefined,
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to load nutrition summary.')
  },

  async analyzeFoodImage(
    input: { file?: File | Blob; imageBase64?: string; mealType?: string },
    options?: { signal?: AbortSignal; onProgress?: (percent: number) => void },
  ): Promise<SnapFoodAnalyzeResult> {
    const mealType = input.mealType ?? 'Lunch'

    if (input.file) {
      const formData = new FormData()
      const fileName = input.file instanceof File ? input.file.name : 'snap_food.jpg'
      formData.append('image', input.file, fileName)
      formData.append('meal_type', mealType)

      const response = await apiClient.post<SnapFoodAnalyzeResult>(
        API_ENDPOINTS.DIET.ANALYZE_FOOD,
        formData,
        {
          timeout: appEnv.aiTimeoutMs,
          signal: options?.signal,
          onUploadProgress: (evt) => {
            if (options?.onProgress && evt.total && evt.total > 0) {
              options.onProgress(Math.round((evt.loaded / evt.total) * 100))
            }
          },
        },
      )
      if (!response.data?.success) {
        throw new ApiError('Food photo analysis failed.', {
          statusCode: response.status,
          rawData: response.data,
        })
      }
      return response.data
    }

    const response = await apiClient.post<SnapFoodAnalyzeResult>(
      API_ENDPOINTS.DIET.ANALYZE_FOOD,
      {
        image_base64: input.imageBase64 ?? '',
        meal_type: mealType,
      },
      {
        timeout: appEnv.aiTimeoutMs,
        signal: options?.signal,
      },
    )
    if (!response.data?.success) {
      throw new ApiError('Food photo analysis failed.', {
        statusCode: response.status,
        rawData: response.data,
      })
    }
    return response.data
  },

  async warmupFoodVision(signal?: AbortSignal): Promise<{ status: string; success: boolean }> {
    const response = await apiClient.get<{ status: string; success: boolean }>(
      API_ENDPOINTS.DIET.ANALYZE_FOOD,
      {
        params: { warmup: 1 },
        timeout: appEnv.aiTimeoutMs,
        signal,
      },
    )
    return response.data
  },
}

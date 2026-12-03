import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type {
  ActivityHistoryData,
  ActivityRecommendationsData,
  LogActivityRequest,
  LoggedActivityData,
} from '@/data/models/activity'
import type { ApiResponse } from '@/types/api'

export const activityApi = {
  async getRecommendations(
    params?: { current_glucose?: number; fitness_level?: string; preferred_activity?: string },
    signal?: AbortSignal,
  ): Promise<ApiResponse<ActivityRecommendationsData>> {
    const response = await apiClient.get<ApiResponse<ActivityRecommendationsData>>(
      API_ENDPOINTS.ACTIVITY.RECOMMENDATIONS,
      {
        params: {
          ...(params?.current_glucose !== undefined
            ? { current_glucose: params.current_glucose }
            : {}),
          ...(params?.fitness_level ? { fitness_level: params.fitness_level } : {}),
          ...(params?.preferred_activity ? { preferred_activity: params.preferred_activity } : {}),
        },
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to load activity recommendations.')
  },

  async logActivity(request: LogActivityRequest): Promise<ApiResponse<LoggedActivityData>> {
    const response = await apiClient.post<ApiResponse<LoggedActivityData>>(
      API_ENDPOINTS.ACTIVITY.LOG,
      request,
    )
    return unwrapApiResponse(response, 'Failed to log workout activity.')
  },

  async getActivityHistory(
    filter?: string,
    signal?: AbortSignal,
  ): Promise<ApiResponse<ActivityHistoryData>> {
    const response = await apiClient.get<ApiResponse<ActivityHistoryData>>(
      API_ENDPOINTS.ACTIVITY.HISTORY,
      {
        params: filter && filter.toLowerCase() !== 'all' ? { filter } : undefined,
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to load activity history.')
  },
}

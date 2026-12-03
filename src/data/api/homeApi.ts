import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type { DashboardData } from '@/data/models/home'
import type { ApiResponse } from '@/types/api'

export const homeApi = {
  async getDashboardData(
    userId?: number | null,
    signal?: AbortSignal,
  ): Promise<ApiResponse<DashboardData>> {
    const response = await apiClient.get<ApiResponse<DashboardData>>(API_ENDPOINTS.HOME.DASHBOARD, {
      params: userId && userId > 0 ? { user_id: userId } : undefined,
      signal,
    })
    return unwrapApiResponse(response, 'Failed to load dashboard data.')
  },
}

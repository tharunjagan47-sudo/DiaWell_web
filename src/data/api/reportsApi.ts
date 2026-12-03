import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type { WeeklyReportData } from '@/data/models/reports'
import type { ApiResponse } from '@/types/api'

export const reportsApi = {
  async getWeeklyReport(
    params?: { user_id?: number | null; end_date?: string | null },
    signal?: AbortSignal,
  ): Promise<ApiResponse<WeeklyReportData>> {
    const response = await apiClient.get<ApiResponse<WeeklyReportData>>(
      API_ENDPOINTS.REPORTS.WEEKLY,
      {
        params: {
          ...(params?.user_id && params.user_id > 0 ? { user_id: params.user_id } : {}),
          ...(params?.end_date ? { end_date: params.end_date } : {}),
        },
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to compile weekly report.')
  },
}

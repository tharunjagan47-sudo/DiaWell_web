import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type {
  DeleteGlucoseData,
  GlucoseDetailsData,
  GlucoseHistoryData,
  LoggedGlucoseData,
  LogGlucoseRequest,
} from '@/data/models/glucose'
import type { ApiResponse } from '@/types/api'

export const glucoseApi = {
  async logGlucose(request: LogGlucoseRequest): Promise<ApiResponse<LoggedGlucoseData>> {
    const response = await apiClient.post<ApiResponse<LoggedGlucoseData>>(
      API_ENDPOINTS.GLUCOSE.LOG,
      request,
    )
    return unwrapApiResponse(response, 'Failed to log glucose reading.')
  },

  async getGlucoseHistory(
    range = '7 days',
    signal?: AbortSignal,
  ): Promise<ApiResponse<GlucoseHistoryData>> {
    const response = await apiClient.get<ApiResponse<GlucoseHistoryData>>(
      API_ENDPOINTS.GLUCOSE.HISTORY,
      {
        params: { range },
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to load glucose history.')
  },

  async getReadingDetails(
    readingId?: number | null,
    signal?: AbortSignal,
  ): Promise<ApiResponse<GlucoseDetailsData>> {
    const response = await apiClient.get<ApiResponse<GlucoseDetailsData>>(
      API_ENDPOINTS.GLUCOSE.DETAILS,
      {
        params: readingId && readingId > 0 ? { reading_id: readingId } : undefined,
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to load reading details.')
  },

  async deleteReading(readingId: number): Promise<ApiResponse<DeleteGlucoseData>> {
    const response = await apiClient.delete<ApiResponse<DeleteGlucoseData>>(
      API_ENDPOINTS.GLUCOSE.DETAILS,
      {
        params: { reading_id: readingId },
      },
    )
    return unwrapApiResponse(response, 'Failed to delete glucose reading.')
  },
}

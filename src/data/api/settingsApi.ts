import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type {
  ChangePasswordRequest,
  DeleteAccountRequest,
  ExportRecordsData,
  NotificationPreferencesData,
  UpdateNotificationPreferencesRequest,
} from '@/data/models/settings'
import type { ApiResponse } from '@/types/api'

export const settingsApi = {
  async getNotificationPreferences(
    signal?: AbortSignal,
  ): Promise<ApiResponse<NotificationPreferencesData>> {
    const response = await apiClient.get<ApiResponse<NotificationPreferencesData>>(
      API_ENDPOINTS.SETTINGS.NOTIFICATION_PREFERENCES,
      { signal },
    )
    return unwrapApiResponse(response, 'Failed to load notification preferences.')
  },

  async updateNotificationPreferences(
    request: UpdateNotificationPreferencesRequest,
  ): Promise<ApiResponse<NotificationPreferencesData>> {
    const response = await apiClient.post<ApiResponse<NotificationPreferencesData>>(
      API_ENDPOINTS.SETTINGS.NOTIFICATION_PREFERENCES,
      request,
    )
    return unwrapApiResponse(response, 'Failed to update notification preferences.')
  },

  async changePassword(request: ChangePasswordRequest): Promise<ApiResponse<unknown>> {
    const response = await apiClient.post<ApiResponse<unknown>>(
      API_ENDPOINTS.SETTINGS.CHANGE_PASSWORD,
      request,
    )
    return unwrapApiResponse(response, 'Failed to change password.')
  },

  async exportPatientReport(
    params: { days?: string; range?: string; format?: string } = {},
    signal?: AbortSignal,
  ): Promise<ApiResponse<ExportRecordsData>> {
    const response = await apiClient.get<ApiResponse<ExportRecordsData>>(
      API_ENDPOINTS.SETTINGS.EXPORT_PATIENT_REPORT,
      {
        params: {
          days: params.days ?? '30',
          range: params.range ?? '30',
          format: params.format ?? 'json',
        },
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to export patient report.')
  },

  async exportRecords(
    params: { range?: string; days?: string; format?: string } = {},
    signal?: AbortSignal,
  ): Promise<ApiResponse<ExportRecordsData>> {
    const response = await apiClient.get<ApiResponse<ExportRecordsData>>(
      API_ENDPOINTS.SETTINGS.EXPORT_RECORDS,
      {
        params: {
          range: params.range ?? 'all',
          days: params.days ?? 'all',
          format: params.format ?? 'json',
        },
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to export health records.')
  },

  async deleteAccount(request: DeleteAccountRequest): Promise<ApiResponse<unknown>> {
    const response = await apiClient.post<ApiResponse<unknown>>(
      API_ENDPOINTS.SETTINGS.DELETE_ACCOUNT,
      request,
    )
    return unwrapApiResponse(response, 'Failed to delete account.')
  },

  async resetUserLogs(): Promise<ApiResponse<{ cleared_user_id: number }>> {
    const response = await apiClient.post<ApiResponse<{ cleared_user_id: number }>>(
      API_ENDPOINTS.SETTINGS.RESET_LOGS,
    )
    return unwrapApiResponse(response, 'Failed to clear patient logs.')
  },
}

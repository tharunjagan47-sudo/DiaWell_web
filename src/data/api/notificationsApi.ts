import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type { MarkReadRequest, NotificationsData } from '@/data/models/notifications'
import type { ApiResponse } from '@/types/api'

export const notificationsApi = {
  async getNotifications(signal?: AbortSignal): Promise<ApiResponse<NotificationsData>> {
    const response = await apiClient.get<ApiResponse<NotificationsData>>(
      API_ENDPOINTS.NOTIFICATIONS.LIST,
      { signal },
    )
    return unwrapApiResponse(response, 'Failed to load notifications.')
  },

  async markAsRead(
    request: MarkReadRequest,
  ): Promise<ApiResponse<{ notification_id: number; is_read: number }>> {
    const response = await apiClient.post<
      ApiResponse<{ notification_id: number; is_read: number }>
    >(API_ENDPOINTS.NOTIFICATIONS.MARK_READ, request)
    return unwrapApiResponse(response, 'Failed to mark notification as read.')
  },

  async clearAllNotifications(): Promise<ApiResponse<{ user_id: number; cleared: boolean }>> {
    const response = await apiClient.post<ApiResponse<{ user_id: number; cleared: boolean }>>(
      API_ENDPOINTS.NOTIFICATIONS.CLEAR_ALL,
    )
    return unwrapApiResponse(response, 'Failed to clear notifications.')
  },
}

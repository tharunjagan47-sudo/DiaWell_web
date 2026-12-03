import { ApiError, apiClient } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type { ChatRequest, ChatResponse } from '@/data/models/chat'
import { appEnv } from '@/utilities/env'

export const chatApi = {
  async sendMessage(request: ChatRequest, signal?: AbortSignal): Promise<ChatResponse> {
    const response = await apiClient.post<ChatResponse>(
      API_ENDPOINTS.AI.CHAT,
      {
        model: 'qwen2.5:0.5b',
        temperature: 0.3,
        message: request.prompt,
        ...request,
      },
      {
        timeout: appEnv.aiTimeoutMs,
        signal,
      },
    )

    const payload = response.data
    if (!payload || !payload.success) {
      throw new ApiError(payload?.message || 'Unable to get a response from DIVA.', {
        statusCode: response.status,
        rawData: payload,
      })
    }

    return payload
  },
}

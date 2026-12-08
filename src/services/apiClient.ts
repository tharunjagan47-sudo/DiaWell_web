import axios, { type AxiosResponse } from 'axios'
import { sessionManager } from '@/data/local/sessionManager'
import type { ApiResponse } from '@/types/api'
import { appEnv } from '@/utilities/env'

function shouldSendCredentials(baseUrl: string): boolean {
  if (baseUrl.startsWith('/')) {
    return true
  }
  if (typeof window === 'undefined') {
    return false
  }
  try {
    const parsed = new URL(baseUrl, window.location.origin)
    return parsed.origin === window.location.origin
  } catch {
    return false
  }
}

export class ApiError extends Error {
  statusCode?: number
  isNetworkError: boolean
  isTimeout: boolean
  isUnauthorized: boolean
  rawData?: unknown

  constructor(
    message: string,
    options?: {
      statusCode?: number
      isNetworkError?: boolean
      isTimeout?: boolean
      isUnauthorized?: boolean
      rawData?: unknown
    },
  ) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = options?.statusCode
    this.isNetworkError = options?.isNetworkError ?? false
    this.isTimeout = options?.isTimeout ?? false
    this.isUnauthorized = options?.isUnauthorized ?? false
    this.rawData = options?.rawData
  }
}

const AUTH_EXEMPT_ENDPOINTS = [
  'auth/login.php',
  'auth/signup.php',
  'auth/register.php',
  'auth/forgotpassword.php',
  'auth/logout.php',
  'login.php',
]

export const apiClient = axios.create({
  baseURL: appEnv.apiBaseUrl,
  // Browser CORS safety: enable credentials when routed same-origin (Vite proxy),
  // avoid credentialed wildcard CORS failure when pointed at an external origin.
  withCredentials: shouldSendCredentials(appEnv.apiBaseUrl),
  timeout: appEnv.apiTimeoutMs,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  if (appEnv.apiBaseUrl.includes('ngrok')) {
    config.headers.set('ngrok-skip-browser-warning', 'true')
  }

  const userId = sessionManager.getUserId()
  if (userId && userId > 0) {
    config.headers.set('X-User-Id', String(userId))
    sessionManager.updateLastActiveTime()
  }

  // Let browser assign exact multipart boundary when uploading FormData
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.delete('Content-Type')
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const requestUrl = error.config?.url ?? ''
      const isAuthEndpoint = AUTH_EXEMPT_ENDPOINTS.some((ep) => requestUrl.includes(ep))

      if (status === 401 && !isAuthEndpoint && sessionManager.isLoggedIn()) {
        sessionManager.clearSession('Your session expired on the server. Please log in again.')
      }

      const normalized = toApiError(error, 'Request failed. Please try again.')
      return Promise.reject(normalized)
    }

    return Promise.reject(toApiError(error, 'An unexpected network error occurred.'))
  },
)

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.message.trim()) {
    return error.message
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.message.toLowerCase().includes('timeout')) {
      return 'Server took too long to respond. Please try again.'
    }
    if (!error.response) {
      return 'Unable to reach DiaWell backend. Verify Apache/XAMPP and your network.'
    }

    const body = error.response.data as Partial<ApiResponse> | string | undefined
    if (body && typeof body === 'object' && typeof body.message === 'string' && body.message.trim()) {
      return body.message.trim()
    }
    if (typeof body === 'string') {
      const cleaned = body.trim()
      if (cleaned && !cleaned.startsWith('<')) {
        return cleaned.slice(0, 180)
      }
    }

    return `Server error (${error.response.status}).`
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message.trim()
  }

  return fallback
}

export function toApiError(error: unknown, fallback: string): ApiError {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status
    const isTimeout =
      error.code === 'ECONNABORTED' || error.message.toLowerCase().includes('timeout')
    const isNetworkError = !error.response && !isTimeout

    return new ApiError(extractApiErrorMessage(error, fallback), {
      statusCode,
      isNetworkError,
      isTimeout,
      isUnauthorized: statusCode === 401,
      rawData: error.response?.data,
    })
  }

  return new ApiError(extractApiErrorMessage(error, fallback))
}

export function unwrapApiResponse<T>(
  response: AxiosResponse<ApiResponse<T>>,
  fallbackError: string,
): ApiResponse<T> {
  const payload = response.data
  if (!payload || typeof payload !== 'object') {
    throw new ApiError(fallbackError, { statusCode: response.status, rawData: payload })
  }
  if (!payload.success) {
    throw new ApiError(payload.message || fallbackError, {
      statusCode: response.status,
      isUnauthorized: response.status === 401,
      rawData: payload,
    })
  }
  return payload
}

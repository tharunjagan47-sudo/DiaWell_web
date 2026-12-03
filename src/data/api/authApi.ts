import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type { ForgotPasswordRequest, LoginRequest, RegisterRequest, UserData } from '@/data/models/auth'
import type { ApiResponse } from '@/types/api'

export const authApi = {
  async login(request: LoginRequest): Promise<ApiResponse<UserData>> {
    const response = await apiClient.post<ApiResponse<UserData>>(API_ENDPOINTS.AUTH.LOGIN, request)
    return unwrapApiResponse(response, 'Login failed.')
  },

  async signup(request: RegisterRequest): Promise<ApiResponse<UserData>> {
    const response = await apiClient.post<ApiResponse<UserData>>(API_ENDPOINTS.AUTH.SIGNUP, request)
    return unwrapApiResponse(response, 'Registration failed.')
  },

  async register(request: RegisterRequest): Promise<ApiResponse<UserData>> {
    const response = await apiClient.post<ApiResponse<UserData>>(
      API_ENDPOINTS.AUTH.REGISTER,
      request,
    )
    return unwrapApiResponse(response, 'Registration failed.')
  },

  async forgotPassword(request: ForgotPasswordRequest): Promise<ApiResponse<{ email: string }>> {
    const response = await apiClient.post<ApiResponse<{ email: string }>>(
      API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      request,
    )
    return unwrapApiResponse(response, 'Failed to reset password.')
  },

  async logout(): Promise<ApiResponse<unknown>> {
    const response = await apiClient.post<ApiResponse<unknown>>(API_ENDPOINTS.AUTH.LOGOUT)
    return unwrapApiResponse(response, 'Failed to log out.')
  },
}

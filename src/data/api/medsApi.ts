import { apiClient, unwrapApiResponse } from '@/data/api/apiClient'
import { API_ENDPOINTS } from '@/data/api/endpoints'
import type {
  AddMedicationRequest,
  MedicationItem,
  MedicationsData,
  SearchMedicationData,
  UpdateMedicationStatusRequest,
} from '@/data/models/meds'
import type { ApiResponse } from '@/types/api'

export const medsApi = {
  async getMedications(date?: string, signal?: AbortSignal): Promise<ApiResponse<MedicationsData>> {
    const response = await apiClient.get<ApiResponse<MedicationsData>>(API_ENDPOINTS.MEDS.LIST, {
      params: date ? { date } : undefined,
      signal,
    })
    return unwrapApiResponse(response, 'Failed to load medications.')
  },

  async addMedication(request: AddMedicationRequest): Promise<ApiResponse<MedicationItem>> {
    const response = await apiClient.post<ApiResponse<MedicationItem>>(
      API_ENDPOINTS.MEDS.ADD,
      request,
    )
    return unwrapApiResponse(response, 'Failed to add medication reminder.')
  },

  async updateMedicationStatus(
    request: UpdateMedicationStatusRequest,
  ): Promise<ApiResponse<{ medication_id: number; status: string; reminder_time: string }>> {
    const response = await apiClient.post<
      ApiResponse<{ medication_id: number; status: string; reminder_time: string }>
    >(API_ENDPOINTS.MEDS.UPDATE_STATUS, request)
    return unwrapApiResponse(response, 'Failed to update medication status.')
  },

  async deleteMedication(
    medicationId: number,
  ): Promise<ApiResponse<{ deleted_medication_id: number }>> {
    const response = await apiClient.delete<ApiResponse<{ deleted_medication_id: number }>>(
      API_ENDPOINTS.MEDS.DELETE,
      {
        params: { medication_id: medicationId },
      },
    )
    return unwrapApiResponse(response, 'Failed to delete medication.')
  },

  async searchMedications(
    query?: string,
    signal?: AbortSignal,
  ): Promise<ApiResponse<SearchMedicationData>> {
    const response = await apiClient.get<ApiResponse<SearchMedicationData>>(
      API_ENDPOINTS.MEDS.SEARCH,
      {
        params: query?.trim() ? { query: query.trim() } : undefined,
        signal,
      },
    )
    return unwrapApiResponse(response, 'Failed to search medications.')
  },
}

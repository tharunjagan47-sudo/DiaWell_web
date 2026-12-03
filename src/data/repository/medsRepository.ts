import { medsApi } from '@/data/api/medsApi'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  AddMedicationRequest,
  MedicationItem,
  MedicationsData,
  SearchMedicationData,
  UpdateMedicationStatusRequest,
} from '@/data/models/meds'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export const medsRepository = {
  async getMedications(date?: string, signal?: AbortSignal): Promise<RepoResult<MedicationsData>> {
    return runRepoTask(async () => {
      const res = await medsApi.getMedications(date, signal)
      if (!res.data) throw new Error('Medications payload unavailable.')
      return res.data
    }, 'Failed to load medications.')
  },

  async addMedication(request: AddMedicationRequest): Promise<RepoResult<MedicationItem>> {
    return runRepoTask(async () => {
      const res = await medsApi.addMedication(request)
      if (!res.data) throw new Error('Failed to create medication reminder.')
      return res.data
    }, 'Failed to add medication reminder.')
  },

  async updateMedicationStatus(
    request: UpdateMedicationStatusRequest,
  ): Promise<RepoResult<{ medication_id: number; status: string; reminder_time: string }>> {
    return runRepoTask(async () => {
      const userId = request.user_id ?? sessionManager.getUserId() ?? undefined
      const res = await medsApi.updateMedicationStatus({
        ...request,
        user_id: userId,
      })
      if (!res.data) throw new Error('Medication status response empty.')
      return res.data
    }, 'Failed to update medication status.')
  },

  async deleteMedication(medicationId: number): Promise<RepoResult<boolean>> {
    return runRepoTask(async () => {
      await medsApi.deleteMedication(medicationId)
      return true
    }, 'Failed to delete medication reminder.')
  },

  async searchMedications(
    query?: string,
    signal?: AbortSignal,
  ): Promise<RepoResult<SearchMedicationData>> {
    return runRepoTask(async () => {
      const res = await medsApi.searchMedications(query, signal)
      if (!res.data) throw new Error('Medication catalog search failed.')
      return res.data
    }, 'Failed to search medications.')
  },
}

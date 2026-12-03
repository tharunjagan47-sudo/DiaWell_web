import { glucoseApi } from '@/data/api/glucoseApi'
import type {
  GlucoseDetailsData,
  GlucoseHistoryData,
  LoggedGlucoseData,
  LogGlucoseRequest,
} from '@/data/models/glucose'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export const glucoseRepository = {
  async logGlucose(request: LogGlucoseRequest): Promise<RepoResult<LoggedGlucoseData>> {
    return runRepoTask(async () => {
      const res = await glucoseApi.logGlucose(request)
      if (!res.data) throw new Error('Failed to save glucose reading.')
      return res.data
    }, 'Failed to log glucose reading.')
  },

  async getGlucoseHistory(
    range = '7 days',
    signal?: AbortSignal,
  ): Promise<RepoResult<GlucoseHistoryData>> {
    return runRepoTask(async () => {
      const res = await glucoseApi.getGlucoseHistory(range, signal)
      if (!res.data) throw new Error('Failed to load glucose history.')
      return res.data
    }, 'Failed to load glucose history.')
  },

  async getReadingDetails(
    readingId?: number | null,
    signal?: AbortSignal,
  ): Promise<RepoResult<GlucoseDetailsData>> {
    return runRepoTask(async () => {
      const res = await glucoseApi.getReadingDetails(readingId, signal)
      if (!res.data) throw new Error('Failed to load reading details.')
      return res.data
    }, 'Failed to load reading details.')
  },

  async deleteReading(readingId: number): Promise<RepoResult<boolean>> {
    return runRepoTask(async () => {
      await glucoseApi.deleteReading(readingId)
      return true
    }, 'Failed to delete glucose reading.')
  },
}

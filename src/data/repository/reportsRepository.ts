import { reportsApi } from '@/data/api/reportsApi'
import { sessionManager } from '@/data/local/sessionManager'
import type { WeeklyReportData } from '@/data/models/reports'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export const reportsRepository = {
  async getWeeklyReport(
    endDate?: string | null,
    signal?: AbortSignal,
  ): Promise<RepoResult<WeeklyReportData>> {
    return runRepoTask(async () => {
      const userId = sessionManager.getUserId()
      const res = await reportsApi.getWeeklyReport(
        {
          user_id: userId,
          end_date: endDate ?? undefined,
        },
        signal,
      )
      if (!res.data) throw new Error('Weekly health report payload empty.')
      return res.data
    }, 'Failed to load weekly health report.')
  },
}

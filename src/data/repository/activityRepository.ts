import { activityApi } from '@/data/api/activityApi'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  ActivityHistoryData,
  ActivityRecommendationsData,
  LogActivityRequest,
  LoggedActivityData,
} from '@/data/models/activity'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export const activityRepository = {
  async getRecommendations(
    params?: { currentGlucose?: number; fitnessLevel?: string; preferredActivity?: string },
    signal?: AbortSignal,
  ): Promise<RepoResult<ActivityRecommendationsData>> {
    return runRepoTask(async () => {
      const res = await activityApi.getRecommendations(
        {
          current_glucose: params?.currentGlucose,
          fitness_level: params?.fitnessLevel,
          preferred_activity: params?.preferredActivity,
        },
        signal,
      )
      if (!res.data) throw new Error('Activity recommendations unavailable.')
      return res.data
    }, 'Failed to load activity recommendations.')
  },

  async logActivity(request: LogActivityRequest): Promise<RepoResult<LoggedActivityData>> {
    return runRepoTask(async () => {
      const userId = request.user_id ?? sessionManager.getUserId() ?? undefined
      const res = await activityApi.logActivity({
        ...request,
        user_id: userId,
      })
      if (!res.data) throw new Error('Failed to save activity log.')
      return res.data
    }, 'Failed to log workout activity.')
  },

  async getActivityHistory(
    filter = 'all',
    signal?: AbortSignal,
  ): Promise<RepoResult<ActivityHistoryData>> {
    return runRepoTask(async () => {
      const res = await activityApi.getActivityHistory(filter, signal)
      if (!res.data) throw new Error('Activity history unavailable.')
      return res.data
    }, 'Failed to load activity history.')
  },
}

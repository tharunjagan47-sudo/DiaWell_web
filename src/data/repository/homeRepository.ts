import { homeApi } from '@/data/api/homeApi'
import { sessionManager } from '@/data/local/sessionManager'
import type { DashboardData } from '@/data/models/home'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'
import { resolveMediaUrl } from '@/utilities/mediaUrl'

export const homeRepository = {
  async getDashboardData(signal?: AbortSignal): Promise<RepoResult<DashboardData>> {
    return runRepoTask(async () => {
      const userId = sessionManager.getUserId()
      const res = await homeApi.getDashboardData(userId, signal)
      if (!res.data) throw new Error('Dashboard payload empty.')
      const profile = res.data.profile
        ? {
            ...res.data.profile,
            photo_url: resolveMediaUrl(
              res.data.profile.photo_url ?? null,
              res.data.profile.profile_pic ?? null,
            ),
          }
        : null
      return {
        ...res.data,
        profile,
      }
    }, 'Failed to load dashboard data.')
  },
}

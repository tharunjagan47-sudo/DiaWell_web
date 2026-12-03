import { notificationsApi } from '@/data/api/notificationsApi'
import type { NotificationsData } from '@/data/models/notifications'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export const notificationsRepository = {
  async getNotifications(signal?: AbortSignal): Promise<RepoResult<NotificationsData>> {
    return runRepoTask(async () => {
      const res = await notificationsApi.getNotifications(signal)
      if (!res.data) throw new Error('Notifications payload empty.')
      return res.data
    }, 'Failed to load notifications.')
  },

  async markAsRead(notificationId: number): Promise<RepoResult<boolean>> {
    return runRepoTask(async () => {
      await notificationsApi.markAsRead({ notification_id: notificationId })
      return true
    }, 'Failed to mark notification as read.')
  },

  async clearAllNotifications(): Promise<RepoResult<boolean>> {
    return runRepoTask(async () => {
      await notificationsApi.clearAllNotifications()
      return true
    }, 'Failed to clear notifications.')
  },
}

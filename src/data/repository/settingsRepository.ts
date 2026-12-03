import { ApiError } from '@/data/api/apiClient'
import { settingsApi } from '@/data/api/settingsApi'
import type {
  ExportRecordsData,
  NotificationPreferencesData,
  UpdateNotificationPreferencesRequest,
} from '@/data/models/settings'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export const settingsRepository = {
  async getNotificationPreferences(
    signal?: AbortSignal,
  ): Promise<RepoResult<NotificationPreferencesData>> {
    return runRepoTask(async () => {
      const res = await settingsApi.getNotificationPreferences(signal)
      if (!res.data) throw new Error('Notification preferences unavailable.')
      return res.data
    }, 'Failed to load notification preferences.')
  },

  async updateNotificationPreferences(
    request: UpdateNotificationPreferencesRequest,
  ): Promise<RepoResult<NotificationPreferencesData>> {
    return runRepoTask(async () => {
      const res = await settingsApi.updateNotificationPreferences(request)
      if (!res.data) throw new Error('Failed to save notification preferences.')
      return res.data
    }, 'Failed to update notification preferences.')
  },

  async changePassword(params: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }): Promise<RepoResult<string>> {
    return runRepoTask(async () => {
      const res = await settingsApi.changePassword({
        current_password: params.currentPassword,
        new_password: params.newPassword,
        confirm_password: params.confirmPassword,
      })
      return res.message || 'Password changed successfully.'
    }, 'Failed to change password.')
  },

  async exportRecords(
    range = 'all',
    signal?: AbortSignal,
  ): Promise<RepoResult<ExportRecordsData>> {
    return runRepoTask(async () => {
      let res
      try {
        res = await settingsApi.exportPatientReport(
          { days: range, range, format: 'json' },
          signal,
        )
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 404) {
          res = await settingsApi.exportRecords(
            { range, days: range, format: 'json' },
            signal,
          )
        } else {
          throw error
        }
      }
      if (!res.data) throw new Error('Export payload empty.')
      return res.data
    }, 'Failed to export medical records.')
  },

  async deleteAccount(password: string): Promise<RepoResult<string>> {
    return runRepoTask(async () => {
      const res = await settingsApi.deleteAccount({ password })
      return res.message || 'Account deleted successfully.'
    }, 'Failed to delete account.')
  },

  async resetUserLogs(): Promise<RepoResult<string>> {
    return runRepoTask(async () => {
      const res = await settingsApi.resetUserLogs()
      return res.message || 'Health logs cleared successfully.'
    }, 'Failed to clear patient logs.')
  },
}

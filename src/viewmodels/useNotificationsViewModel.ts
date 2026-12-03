import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type { NotificationItemData } from '@/data/models/notifications'
import { notificationsRepository } from '@/data/repository/notificationsRepository'

export interface NotificationsUiState {
  isLoading: boolean
  isRefreshing: boolean
  dateHeader: string
  unreadCount: number
  notifications: NotificationItemData[]
  errorMessage: string | null
}

export function useNotificationsViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true

  const [uiState, setUiState] = useState<NotificationsUiState>({
    isLoading: false,
    isRefreshing: false,
    dateHeader: 'Today',
    unreadCount: 0,
    notifications: [],
    errorMessage: null,
  })

  const abortRef = useRef<AbortController | null>(null)

  const loadNotifications = useCallback(async (isRefresh = false): Promise<void> => {
    if (!sessionManager.isLoggedIn()) return

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setUiState((prev) => ({
      ...prev,
      isLoading: isRefresh ? prev.isLoading : prev.notifications.length === 0,
      isRefreshing: isRefresh,
      errorMessage: null,
    }))

    const result = await notificationsRepository.getNotifications(controller.signal)
    if (controller.signal.aborted) return

    if (!result.ok) {
      setUiState((prev) => ({
        ...prev,
        isLoading: false,
        isRefreshing: false,
        errorMessage: result.error,
      }))
      return
    }

    setUiState({
      isLoading: false,
      isRefreshing: false,
      dateHeader: result.data.date_header,
      unreadCount: result.data.unread_count,
      notifications: result.data.notifications,
      errorMessage: null,
    })
  }, [])

  useEffect(() => {
    if (!autoLoad || !sessionManager.isLoggedIn()) return
    const timer = window.setTimeout(() => {
      void loadNotifications(false)
    }, 0)
    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [autoLoad, loadNotifications])

  const markAsRead = useCallback(async (notificationId: number): Promise<boolean> => {
    const result = await notificationsRepository.markAsRead(notificationId)
    if (!result.ok) {
      setUiState((prev) => ({ ...prev, errorMessage: result.error }))
      return false
    }

    setUiState((prev) => {
      const updatedList = prev.notifications.map((item) =>
        item.id === notificationId ? { ...item, is_unread: false, is_read: 1 } : item,
      )
      return {
        ...prev,
        notifications: updatedList,
        unreadCount: updatedList.filter((item) => item.is_unread).length,
      }
    })
    return true
  }, [])

  const clearAll = useCallback(async (): Promise<boolean> => {
    const result = await notificationsRepository.clearAllNotifications()
    if (!result.ok) {
      setUiState((prev) => ({ ...prev, errorMessage: result.error }))
      return false
    }
    setUiState((prev) => ({
      ...prev,
      notifications: [],
      unreadCount: 0,
      errorMessage: null,
    }))
    return true
  }, [])

  return {
    uiState,
    loadNotifications,
    markAsRead,
    clearAll,
  }
}

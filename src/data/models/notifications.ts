export interface NotificationItemData {
  id: number
  title: string
  body: string
  type: string
  time: string
  created_at: string
  is_unread: boolean
  is_read: number
}

export interface NotificationsData {
  user_id: number
  date_header: string
  total: number
  unread_count: number
  notifications: NotificationItemData[]
}

export interface MarkReadRequest {
  notification_id: number
}

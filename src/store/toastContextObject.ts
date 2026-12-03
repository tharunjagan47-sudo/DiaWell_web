import { createContext } from 'react'

export type ToastTone = 'success' | 'error' | 'warning' | 'info'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastItem {
  id: string
  tone: ToastTone
  title: string
  description?: string
  durationMs: number
  action?: ToastAction
}

export interface ShowToastOptions {
  tone?: ToastTone
  title: string
  description?: string
  durationMs?: number
  action?: ToastAction
}

export interface ToastContextValue {
  toasts: ToastItem[]
  showToast: (options: ShowToastOptions) => string
  dismissToast: (id: string) => void
  clearAllToasts: () => void
  success: (title: string, description?: string) => string
  error: (title: string, description?: string) => string
  warning: (title: string, description?: string) => string
  info: (title: string, description?: string) => string
}

export const ToastContext = createContext<ToastContextValue | null>(null)

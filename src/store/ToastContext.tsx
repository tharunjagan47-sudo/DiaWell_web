import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ToastContext,
  type ShowToastOptions,
  type ToastContextValue,
  type ToastItem,
  type ToastTone,
} from '@/store/toastContextObject'

const MAX_VISIBLE_TOASTS = 4
const DEFAULT_DURATION_MS = 4500

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<string, number>>(new Map())

  const dismissToast = useCallback((id: string) => {
    const timerId = timersRef.current.get(id)
    if (timerId !== undefined) {
      window.clearTimeout(timerId)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clearAllToasts = useCallback(() => {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId))
    timersRef.current.clear()
    setToasts([])
  }, [])

  const showToast = useCallback(
    (options: ShowToastOptions) => {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

      const item: ToastItem = {
        id,
        tone: options.tone ?? 'info',
        title: options.title,
        description: options.description,
        durationMs: options.durationMs ?? DEFAULT_DURATION_MS,
        action: options.action,
      }

      setToasts((prev) => {
        const next = [item, ...prev]
        return next.slice(0, MAX_VISIBLE_TOASTS)
      })

      if (item.durationMs > 0) {
        const timerId = window.setTimeout(() => {
          dismissToast(id)
        }, item.durationMs)
        timersRef.current.set(id, timerId)
      }

      return id
    },
    [dismissToast],
  )

  const createToneHelper = useCallback(
    (tone: ToastTone) => (title: string, description?: string) =>
      showToast({ tone, title, description }),
    [showToast],
  )

  const value = useMemo<ToastContextValue>(
    () => ({
      toasts,
      showToast,
      dismissToast,
      clearAllToasts,
      success: createToneHelper('success'),
      error: createToneHelper('error'),
      warning: createToneHelper('warning'),
      info: createToneHelper('info'),
    }),
    [toasts, showToast, dismissToast, clearAllToasts, createToneHelper],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

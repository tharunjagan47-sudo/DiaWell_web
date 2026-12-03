export type DomainEventTopic =
  | 'meds:changed'
  | 'glucose:changed'
  | 'diet:changed'
  | 'activity:changed'
  | 'profile:changed'
  | 'notifications:changed'

const domainListeners = new Map<DomainEventTopic, Set<() => void>>()

export function emitDomainEvent(topic: DomainEventTopic): void {
  const listeners = domainListeners.get(topic)
  if (!listeners) return
  listeners.forEach((listener) => {
    try {
      listener()
    } catch {
      // Ignore subscriber errors
    }
  })
}

export function subscribeDomainEvent(topic: DomainEventTopic, listener: () => void): () => void {
  const existing = domainListeners.get(topic) ?? new Set<() => void>()
  existing.add(listener)
  domainListeners.set(topic, existing)
  return () => {
    existing.delete(listener)
    if (existing.size === 0) {
      domainListeners.delete(topic)
    }
  }
}

export function formatLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatShortDateLabel(date: Date = new Date()): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatRelativeDateLabel(date: Date = new Date()): string {
  const todayIso = formatLocalIsoDate(new Date())
  const targetIso = formatLocalIsoDate(date)
  if (targetIso === todayIso) {
    return 'Today'
  }
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (targetIso === formatLocalIsoDate(yesterday)) {
    return 'Yesterday'
  }
  return formatShortDateLabel(date)
}

export function formatTime12h(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

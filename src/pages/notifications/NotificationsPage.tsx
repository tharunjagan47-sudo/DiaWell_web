import { Bell, Check, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { useNotificationsViewModel } from '@/viewmodels/useNotificationsViewModel'

export function NotificationsPage() {
  const toast = useToast()
  const { uiState, markAsRead, clearAll } = useNotificationsViewModel()

  const handleClearAll = async () => {
    const ok = await clearAll()
    if (ok) toast.success('Notifications cleared')
  }

  return (
    <div className="dw-animate-pop-in mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Notifications
          </h2>
          <p className="text-xs text-[var(--dw-text-secondary)]">
            {uiState.unreadCount} unread alert(s) · {uiState.dateHeader}
          </p>
        </div>

        {uiState.notifications.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => void handleClearAll()}
          >
            Clear All
          </Button>
        )}
      </div>

      {uiState.errorMessage && <AuthAlert tone="error" message={uiState.errorMessage} />}

      {uiState.isLoading && uiState.notifications.length === 0 ? (
        <SkeletonStatGrid count={2} />
      ) : uiState.notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="All caught up"
          description="Medication reminders, glucose alerts, and weekly report notices will appear here."
        />
      ) : (
        <Card>
          <CardHeader title="Recent Alerts" />
          <CardBody className="space-y-3">
            {uiState.notifications.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/55 p-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--dw-text-primary)]">
                      {item.title}
                    </span>
                    {item.is_unread && (
                      <Badge tone="brand" dot>
                        Unread
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-[var(--dw-text-secondary)]">{item.body}</p>
                  <p className="text-[11px] text-[var(--dw-text-muted)]">{item.time}</p>
                </div>

                {item.is_unread && (
                  <Button
                    size="sm"
                    variant="soft"
                    leftIcon={<Check className="h-3.5 w-3.5" />}
                    onClick={() => void markAsRead(item.id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  )
}

import type { LucideIcon } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'

interface StatusPillProps {
  icon?: LucideIcon
  label: string
  tone?: 'emerald' | 'purple' | 'sky' | 'amber' | 'rose'
}

const LEGACY_TONE_MAP: Record<NonNullable<StatusPillProps['tone']>, BadgeTone> = {
  emerald: 'success',
  purple: 'brand',
  sky: 'info',
  amber: 'warning',
  rose: 'danger',
}

export function StatusPill({ icon: Icon, label, tone = 'purple' }: StatusPillProps) {
  return (
    <Badge
      tone={LEGACY_TONE_MAP[tone]}
      size="md"
      icon={Icon ? <Icon className="h-3.5 w-3.5" aria-hidden="true" /> : undefined}
    >
      {label}
    </Badge>
  )
}

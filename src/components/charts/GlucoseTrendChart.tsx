import { useMemo, useState } from 'react'
import { Droplets, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import type { GlucoseChartPoint } from '@/data/models/glucose'

export interface GlucoseTrendChartProps {
  points: GlucoseChartPoint[]
  targetFasting?: number | null
  targetPostmeal?: number | null
  onLogGlucose?: () => void
}

export function GlucoseTrendChart({
  points,
  targetFasting,
  targetPostmeal,
  onLogGlucose,
}: GlucoseTrendChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const chartGeometry = useMemo(() => {
    if (points.length === 0) return null

    const width = 640
    const height = 220
    const padLeft = 44
    const padRight = 18
    const padTop = 18
    const padBottom = 30
    const innerWidth = width - padLeft - padRight
    const innerHeight = height - padTop - padBottom

    const values = points.map((p) => p.value)
    const minDomain = Math.max(
      40,
      Math.floor(Math.min(...values, targetFasting ?? 80) / 10) * 10 - 10,
    )
    const maxDomain = Math.min(
      450,
      Math.ceil(Math.max(...values, targetPostmeal ?? 160) / 10) * 10 + 15,
    )
    const span = Math.max(40, maxDomain - minDomain)

    const toX = (idx: number) =>
      points.length === 1
        ? padLeft + innerWidth / 2
        : padLeft + (idx / (points.length - 1)) * innerWidth

    const toY = (val: number) =>
      padTop + innerHeight - ((val - minDomain) / span) * innerHeight

    const coords = points.map((point, idx) => ({
      ...point,
      x: toX(idx),
      y: toY(point.value),
    }))

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ')

    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + innerHeight).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + innerHeight).toFixed(1)} Z`
        : ''

    const yTicks = [minDomain, Math.round(minDomain + span / 2), maxDomain]

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      innerWidth,
      innerHeight,
      coords,
      linePath,
      areaPath,
      yTicks,
      toY,
    }
  }, [points, targetFasting, targetPostmeal])

  if (!chartGeometry || points.length === 0) {
    return (
      <EmptyState
        icon={<Droplets className="h-5 w-5" />}
        title="No glucose readings logged yet"
        description="Log your first fasting or post-meal blood sugar reading to visualize your 7-day trend."
        action={
          onLogGlucose ? (
            <Button
              variant="primary"
              size="sm"
              pill
              shimmer
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={onLogGlucose}
            >
              Log Glucose
            </Button>
          ) : undefined
        }
      />
    )
  }

  const activePoint = hoveredIndex !== null ? chartGeometry.coords[hoveredIndex] : null

  return (
    <div className="space-y-3">
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
          className="h-56 w-full select-none"
          role="img"
          aria-label="7-day blood glucose trend chart"
        >
          <defs>
            <linearGradient id="dwGlucoseArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--dw-brand-primary)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--dw-brand-primary)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Y gridlines & labels */}
          {chartGeometry.yTicks.map((tick) => {
            const y = chartGeometry.toY(tick)
            return (
              <g key={tick}>
                <line
                  x1={chartGeometry.padLeft}
                  y1={y}
                  x2={chartGeometry.width - chartGeometry.padRight}
                  y2={y}
                  stroke="var(--dw-border)"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={chartGeometry.padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[var(--dw-text-muted)] text-[10px] font-medium"
                >
                  {tick}
                </text>
              </g>
            )
          })}

          {/* Fasting target line */}
          {targetFasting && targetFasting > 0 && (
            <g>
              <line
                x1={chartGeometry.padLeft}
                y1={chartGeometry.toY(targetFasting)}
                x2={chartGeometry.width - chartGeometry.padRight}
                y2={chartGeometry.toY(targetFasting)}
                stroke="var(--dw-success)"
                strokeDasharray="6 4"
                strokeWidth="1.25"
                strokeOpacity="0.75"
              />
            </g>
          )}

          {/* Area fill */}
          {chartGeometry.areaPath && (
            <path d={chartGeometry.areaPath} fill="url(#dwGlucoseArea)" />
          )}

          {/* Line */}
          <path
            d={chartGeometry.linePath}
            fill="none"
            stroke="var(--dw-brand-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {chartGeometry.coords.map((pt, idx) => {
            const isActive = hoveredIndex === idx
            return (
              <g
                key={`${pt.date}-${pt.time}-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5.5 : 3.5}
                  fill="var(--dw-surface-card)"
                  stroke="var(--dw-brand-primary)"
                  strokeWidth={isActive ? 3 : 2}
                />
              </g>
            )
          })}

          {/* X-axis sparse date labels */}
          {[0, Math.floor((chartGeometry.coords.length - 1) / 2), chartGeometry.coords.length - 1]
            .filter((idx, pos, arr) => arr.indexOf(idx) === pos && chartGeometry.coords[idx])
            .map((idx) => {
              const pt = chartGeometry.coords[idx]
              return (
                <text
                  key={`x-${idx}`}
                  x={pt.x}
                  y={chartGeometry.height - 8}
                  textAnchor="middle"
                  className="fill-[var(--dw-text-muted)] text-[10px] font-medium"
                >
                  {pt.date}
                </text>
              )
            })}
        </svg>
      </div>

      {/* Interactive Legend & Hover Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dw-border)] pt-2.5 text-xs">
        <div className="flex items-center gap-4 text-[var(--dw-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--dw-brand-primary)]" />
            <span>Glucose (mg/dL)</span>
          </span>
          {targetFasting && targetFasting > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-[var(--dw-success)]" />
              <span>Fasting Target ({targetFasting} mg/dL)</span>
            </span>
          )}
        </div>

        <span className="font-medium text-[var(--dw-text-secondary)]">
          {activePoint
            ? `${activePoint.value} mg/dL · ${activePoint.type} (${activePoint.date} ${activePoint.time})`
            : 'Hover a point to inspect reading'}
        </span>
      </div>
    </div>
  )
}

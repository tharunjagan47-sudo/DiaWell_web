import { ArrowLeft, PieChart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useDietViewModel } from '@/viewmodels/useDietViewModel'

export function NutritionSummaryPage() {
  const navigate = useNavigate()
  const { logState } = useDietViewModel()
  const summary = logState.nutritionSummary

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.DIET)}
        >
          Back to Diet Plan
        </Button>
      </div>

      {logState.errorMessage && <AuthAlert tone="error" message={logState.errorMessage} />}

      {logState.isLoading && !summary ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <>
          <Card>
            <CardHeader
              title="Daily Calorie Progress"
              description={summary?.calories.consumed_label || '0 kcal consumed'}
              action={<PieChart className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
            />
            <CardBody className="space-y-3">
              <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--dw-bg-secondary)]">
                <div
                  className="h-full rounded-full dw-brand-gradient transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(0, summary?.calories.progress_percent ?? 0))}%`,
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-[var(--dw-text-secondary)]">
                <span>Consumed: {summary?.calories.consumed ?? 0} kcal</span>
                <span>Target: {summary?.calories.target ?? 1800} kcal</span>
                <span>Remaining: {summary?.calories.remaining ?? 0} kcal</span>
              </div>
            </CardBody>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Breakfast"
              value={summary?.meals_breakdown.breakfast || '0 kcal'}
              accentTone="brand"
              icon={<PieChart className="h-5 w-5" />}
            />
            <StatCard
              title="Lunch"
              value={summary?.meals_breakdown.lunch || '0 kcal'}
              accentTone="success"
              icon={<PieChart className="h-5 w-5" />}
            />
            <StatCard
              title="Snacks"
              value={summary?.meals_breakdown.snacks || '0 kcal'}
              accentTone="warning"
              icon={<PieChart className="h-5 w-5" />}
            />
            <StatCard
              title="Dinner"
              value={summary?.meals_breakdown.dinner || '0 kcal'}
              accentTone="info"
              icon={<PieChart className="h-5 w-5" />}
            />
          </div>
        </>
      )}
    </div>
  )
}

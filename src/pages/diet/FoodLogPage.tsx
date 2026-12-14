import { useState } from 'react'
import { ArrowLeft, Plus, Trash2, Utensils } from 'lucide-react'
import { PreMealSpikeModal } from '@/components/PreMealSpikeModal'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useDietViewModel } from '@/viewmodels/useDietViewModel'

export function FoodLogPage() {
  const [showSnapSpike, setShowSnapSpike] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()
  const { logState, logTotals, loadFoodLog, deleteMeal } = useDietViewModel()
  const [mealToDelete, setMealToDelete] = useState<{ id: number; title: string } | null>(null)

  const handleDelete = async () => {
    if (!mealToDelete) return
    const { id, title } = mealToDelete
    setMealToDelete(null)
    const ok = await deleteMeal(id)
    if (ok) {
      toast.success('Meal removed', `${title} deleted from your log.`)
    }
  }

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.DIET)}
        >
          Back to Diet Plan
        </Button>

        <div className="flex items-center gap-3">
          <Input
            type="date"
            value={logState.selectedDate}
            onChange={(e) => void loadFoodLog(e.target.value)}
            containerClassName="w-40"
          />
          <Button
            variant="primary"
            size="sm"
            pill
            shimmer
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => navigate(ROUTES.DIET_EXPLORE)}
          >
            Add Food
          </Button>
        </div>
      </div>

      {logState.errorMessage && <AuthAlert tone="error" message={logState.errorMessage} />}

      {logState.isLoading && logState.meals.length === 0 ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Calories"
            value={`${logTotals.totalCaloriesNum} kcal`}
            subtitle={logState.selectedDateLabel}
            accentTone="brand"
            icon={<Utensils className="h-5 w-5" />}
          />
          <StatCard
            title="Carbohydrates"
            value={`${logTotals.totalCarbsG}g`}
            subtitle="Daily intake"
            accentTone="warning"
            icon={<Utensils className="h-5 w-5" />}
          />
          <StatCard
            title="Protein"
            value={`${logTotals.totalProteinG}g`}
            subtitle="Daily intake"
            accentTone="success"
            icon={<Utensils className="h-5 w-5" />}
          />
          <StatCard
            title="Fat"
            value={`${logTotals.totalFatG}g`}
            subtitle="Daily intake"
            accentTone="info"
            icon={<Utensils className="h-5 w-5" />}
          />
        </div>
      )}

      <Card>
        <CardHeader
          title={`Logged Meals (${logState.selectedDateLabel})`}
          description={`${logState.meals.length} meal(s) recorded`}
        />
        <CardBody>
          {logState.meals.length === 0 ? (
            <EmptyState
              icon={<Utensils className="h-5 w-5" />}
              title="No meals logged for this date"
              description="Explore the nutrition catalog or use Snap Food AI to log a meal."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" pill shimmer onClick={() => navigate(ROUTES.DIET_EXPLORE)}>
                    Explore Foods
                  </Button>
                  <Button size="sm" pill variant="secondary" onClick={() => setShowSnapSpike(true)}>
                    Snap Food &amp; Spike Check
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="space-y-3">
              {logState.meals.map((meal) => (
                <div
                  key={meal.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/50 px-4 py-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[var(--dw-text-primary)]">
                        {meal.title}
                      </span>
                      <Badge tone="brand">{meal.category}</Badge>
                    </div>
                    <p className="text-xs text-[var(--dw-text-muted)]">
                      {meal.portion} · {meal.time} · C:{meal.carbs_g}g P:{meal.protein_g}g F:
                      {meal.fat_g}g
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="dw-tabular text-sm font-bold text-[var(--dw-text-primary)]">
                      {meal.calories}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setMealToDelete({ id: meal.id, title: meal.title })}
                      aria-label={`Delete ${meal.title}`}
                    >
                      <Trash2 className="h-4 w-4 text-[var(--dw-danger)]" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <ConfirmDialog
        open={Boolean(mealToDelete)}
        onClose={() => setMealToDelete(null)}
        onConfirm={handleDelete}
        title="Remove logged meal?"
        description={
          mealToDelete
            ? `Remove "${mealToDelete.title}" from your food log for ${logState.selectedDateLabel}?`
            : ''
        }
        confirmLabel="Remove"
        cancelLabel="Cancel"
        tone="danger"
      />
      <PreMealSpikeModal open={showSnapSpike} onClose={() => setShowSnapSpike(false)} />
    </div>
  )
}

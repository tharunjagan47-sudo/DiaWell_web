import { useEffect, useState } from 'react'
import { ArrowLeft, Plus } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useDietViewModel } from '@/viewmodels/useDietViewModel'

export function FoodDetailsPage() {
  const { foodId } = useParams<{ foodId: string }>()
  const [searchParams] = useSearchParams()
  const dishName = searchParams.get('name')
  const navigate = useNavigate()
  const toast = useToast()

  const { detailsState, loadFoodDetails, logMeal } = useDietViewModel({ autoLoad: false })
  const [mealCategory, setMealCategory] = useState('Lunch')

  useEffect(() => {
    const idNum = foodId ? Number(foodId) : null
    const timer = window.setTimeout(() => {
      void loadFoodDetails({
        foodId: idNum && Number.isFinite(idNum) ? idNum : null,
        dishName,
      })
    }, 0)
    return () => window.clearTimeout(timer)
  }, [foodId, dishName, loadFoodDetails])

  const details = detailsState.details

  const handleLog = async () => {
    if (!details) return
    const ok = await logMeal({
      meal_category: mealCategory,
      food_name: details.title,
      portion: details.portion || '100 g',
      calories: details.calories,
      carbs_g: details.macros.carbs_g,
      protein_g: details.macros.protein_g,
      fat_g: details.macros.fat_g,
    })
    if (ok) {
      toast.success('Meal logged', `${details.title} added to ${mealCategory}.`)
      navigate(ROUTES.DIET_LOG)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => navigate(ROUTES.DIET_EXPLORE)}
      >
        Back to Explore Foods
      </Button>

      {detailsState.errorMessage && <AuthAlert tone="error" message={detailsState.errorMessage} />}

      {detailsState.isLoading || !details ? (
        <Skeleton className="h-72 w-full rounded-[18px]" />
      ) : (
        <Card>
          <CardHeader
            title={details.title}
            description={`${details.category} · ${details.diet_type} · ${details.portion}`}
            action={<Badge tone="brand">{details.calories_label}</Badge>}
          />
          <CardBody className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[var(--dw-border)] p-3">
                <p className="text-[11px] text-[var(--dw-text-muted)]">Carbs</p>
                <p className="text-base font-bold text-[var(--dw-text-primary)]">
                  {details.macros.carbs_g}g
                </p>
              </div>
              <div className="rounded-xl border border-[var(--dw-border)] p-3">
                <p className="text-[11px] text-[var(--dw-text-muted)]">Protein</p>
                <p className="text-base font-bold text-[var(--dw-text-primary)]">
                  {details.macros.protein_g}g
                </p>
              </div>
              <div className="rounded-xl border border-[var(--dw-border)] p-3">
                <p className="text-[11px] text-[var(--dw-text-muted)]">Fat</p>
                <p className="text-base font-bold text-[var(--dw-text-primary)]">
                  {details.macros.fat_g}g
                </p>
              </div>
              <div className="rounded-xl border border-[var(--dw-border)] p-3">
                <p className="text-[11px] text-[var(--dw-text-muted)]">Fiber</p>
                <p className="text-base font-bold text-[var(--dw-text-primary)]">
                  {details.macros.fiber_g}g
                </p>
              </div>
            </div>

            {details.diabetic_guidance && (
              <div className="rounded-xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)] p-4 text-xs leading-relaxed text-[var(--dw-text-primary)]">
                <p className="font-bold text-[var(--dw-brand-soft-text)]">
                  Glycemic Index: {details.glycemic_index}
                </p>
                <p className="mt-1">{details.diabetic_guidance}</p>
              </div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[var(--dw-border)] pt-4">
              <Select
                label="Log Under Meal"
                value={mealCategory}
                options={['Breakfast', 'Lunch', 'Snack', 'Dinner'].map((c) => ({
                  label: c,
                  value: c,
                }))}
                onChange={(e) => setMealCategory(e.target.value)}
                containerClassName="w-44"
              />
              <Button
                variant="primary"
                pill
                shimmer
                loading={detailsState.isLogging}
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => void handleLog()}
              >
                Log This Meal
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

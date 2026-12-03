import { ArrowLeft, ArrowRight, Search, Utensils } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input, SegmentedControl } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useDietViewModel } from '@/viewmodels/useDietViewModel'

const CATEGORY_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: 'Breakfast', value: 'Breakfast' },
  { label: 'Lunch', value: 'Lunch' },
  { label: 'Snack', value: 'Snack' },
  { label: 'Dinner', value: 'Dinner' },
]

export function ExploreFoodPage() {
  const navigate = useNavigate()
  const { exploreState, filteredMeals, setExploreFilter, exploreFoods } = useDietViewModel()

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

        <SegmentedControl
          options={CATEGORY_OPTIONS}
          value={exploreState.selectedCategory}
          onChange={(val) => setExploreFilter({ selectedCategory: val })}
          size="sm"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          label="Search Nutrition Catalog"
          placeholder="Search idli, oats, dal, paneer..."
          leftIcon={<Search className="h-4 w-4" />}
          value={exploreState.searchQuery}
          onChange={(e) => setExploreFilter({ searchQuery: e.target.value })}
          containerClassName="flex-1"
        />
        <Button
          variant="primary"
          loading={exploreState.isLoading}
          onClick={() =>
            void exploreFoods({
              query: exploreState.searchQuery,
              category: exploreState.selectedCategory,
            })
          }
        >
          Search Server
        </Button>
      </div>

      {exploreState.errorMessage && <AuthAlert tone="error" message={exploreState.errorMessage} />}

      {exploreState.isLoading && exploreState.meals.length === 0 ? (
        <SkeletonStatGrid count={6} />
      ) : filteredMeals.length === 0 ? (
        <EmptyState
          icon={<Utensils className="h-5 w-5" />}
          title="No matching foods found"
          description="Try clearing your search query or switching to All categories."
          action={
            <Button
              size="sm"
              onClick={() => setExploreFilter({ searchQuery: '', selectedCategory: 'All' })}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMeals.map((food) => (
            <Card
              key={`${food.id}-${food.title}`}
              variant="interactive"
              padding="md"
              className="cursor-pointer space-y-3"
              onClick={() =>
                navigate(`/app/diet/food/${food.id}?name=${encodeURIComponent(food.title)}`)
              }
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[var(--dw-text-primary)]">
                    {food.title}
                  </h3>
                  <p className="text-[11px] text-[var(--dw-text-muted)]">
                    {food.category} · {food.diet_type}
                  </p>
                </div>
                <Badge tone="brand">{food.calories}</Badge>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dw-text-secondary)]">
                <span>
                  C: {food.carbs_g}g · P: {food.protein_g}g · F: {food.fat_g}g
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--dw-brand-primary)]">
                  <span>GI: {food.glycemic_index}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

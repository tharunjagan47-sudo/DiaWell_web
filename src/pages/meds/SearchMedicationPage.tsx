import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, Pill, Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useMedsViewModel } from '@/viewmodels/useMedsViewModel'

export function SearchMedicationPage() {
  const navigate = useNavigate()
  const { searchState, searchMedications } = useMedsViewModel({ autoLoad: false })

  useEffect(() => {
    const timer = window.setTimeout(() => {
      searchMedications('Metformin', true)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [searchMedications])

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => navigate(ROUTES.MEDS)}
        >
          Back to Medications
        </Button>

        <Button
          variant="primary"
          size="sm"
          pill
          shimmer
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={() => navigate(ROUTES.MEDS_ADD)}
        >
          Add Custom Medication
        </Button>
      </div>

      <Input
        label="Search Medication Catalog"
        placeholder="Search Metformin, Glimepiride, Insulin..."
        leftIcon={<Search className="h-4 w-4" />}
        value={searchState.query}
        onChange={(e) => searchMedications(e.target.value)}
      />

      {searchState.errorMessage && <AuthAlert tone="error" message={searchState.errorMessage} />}

      {searchState.isSearching && searchState.results.length === 0 ? (
        <SkeletonStatGrid count={4} />
      ) : searchState.results.length === 0 ? (
        <EmptyState
          icon={<Pill className="h-5 w-5" />}
          title="No medications found"
          description="Try another medication name or create a custom reminder."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {searchState.results.map((item, idx) => (
            <Card
              key={`${item.product_id ?? idx}-${item.name}`}
              variant="interactive"
              padding="md"
              className="cursor-pointer space-y-2"
              onClick={() => navigate(ROUTES.MEDS_ADD, { state: { catalogItem: item } })}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[var(--dw-text-primary)]">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[var(--dw-text-muted)]">
                    {item.dose} · {item.manufacturer}
                  </p>
                </div>
                <Badge tone="brand">{item.category}</Badge>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--dw-text-secondary)]">
                <span className="truncate">{item.primary_ingredient}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--dw-brand-primary)]" />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

import { useRef, useState } from 'react'
import {
  Camera,
  CheckCircle2,
  ListChecks,
  PieChart,
  Plus,
  Search,
  Sparkles,
  Upload,
  Utensils,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input, Select } from '@/components/ui/Input'
import { Skeleton, SkeletonStatGrid } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import { AuthAlert } from '@/pages/auth/AuthAlert'
import { ROUTES } from '@/routes/routeCatalog'
import { useDietViewModel } from '@/viewmodels/useDietViewModel'

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Snack', 'Dinner']
const DIET_PREFS = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Low-Carb / Keto', 'Pescatarian']
const HEALTH_FOCUSES = [
  'Glucose Control',
  'Weight Management',
  'Heart & Metabolic Health',
  'High Protein',
]

async function compressImageForVision(file: File): Promise<File> {
  if (typeof document === 'undefined' || !file.type.startsWith('image/')) {
    return file
  }
  return new Promise((resolve) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const maxDim = 1024
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(file)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file)
            return
          }
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }))
        },
        'image/jpeg',
        0.82,
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }
    img.src = objectUrl
  })
}

export function DailyDietPlanPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)

  const {
    aiState,
    snapFoodState,
    updateHealthInputsAndRecommend,
    analyzeFoodPhoto,
    clearSnapFoodResult,
    logMeal,
  } = useDietViewModel()

  const [glucoseInput, setGlucoseInput] = useState('')
  const [dietPref, setDietPref] = useState(aiState.activeDietPreference || 'Vegetarian')
  const [healthFocus, setHealthFocus] = useState(aiState.activeHealthFocus || 'Glucose Control')
  const [snapMealType, setSnapMealType] = useState('Lunch')
  const [loggingId, setLoggingId] = useState<number | null>(null)
  const [spikeSim, setSpikeSim] = useState<{
    risk_tier?: string
    projected_peak_as_is?: number
    projected_peak_after_walk?: number
    required_walk_mins?: number
    walk_balance_advice?: string
  } | null>(null)

  const handleFileChange = async (file?: File | null) => {
    if (!file) return
    setSpikeSim(null)
    const compressed = await compressImageForVision(file)
    const result = await analyzeFoodPhoto({ file: compressed, mealType: snapMealType })
    if (result) {
      toast.success('Meal analyzed', `${result.dish_name} (${result.calories} kcal)`)
      try {
        const netCarbs = Math.max(1, (result.carbs_g ?? 0) - (result.fiber_g ?? 0))
        const giTier = netCarbs > 55 ? 3 : netCarbs > 30 ? 2 : 1
        const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/diawell_backend'
        const simRes = await fetch(`${apiBase}/diet/pre_meal_simulate.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: Number(localStorage.getItem('user_id') || 1),
            food_items: result.dish_name,
            carbs_g: result.carbs_g ?? 0,
            fiber_g: result.fiber_g ?? 0,
            net_carbs_g: netCarbs,
            protein_g: result.protein_g ?? 0,
            fat_g: result.fat_g ?? 0,
            gi_tier: giTier,
          }),
        })
        const simJson = await simRes.json()
        if (simRes.ok && simJson?.data?.simulation) {
          setSpikeSim(simJson.data.simulation)
        }
      } catch {
        // Ignore simulation errors
      }
    }
  }

  const handleLogAnalyzedMeal = async () => {
    const res = snapFoodState.result
    if (!res) return
    const ok = await logMeal({
      meal_category: res.meal_type || snapMealType,
      food_name: res.dish_name,
      portion: '1 serving',
      calories: res.calories,
      carbs_g: res.carbs_g,
      protein_g: res.protein_g,
      fat_g: res.fat_g,
    })
    if (ok) {
      toast.success('Meal logged', `${res.dish_name} added to your food log.`)
      clearSnapFoodResult()
    }
  }

  const handleUpdateInputs = async () => {
    const g = Number(glucoseInput || aiState.activeGlucose || 110)
    const ok = await updateHealthInputsAndRecommend({
      currentGlucose: Number.isFinite(g) && g > 0 ? g : 110,
      dietPreference: dietPref,
      healthFocus,
    })
    if (ok) {
      toast.success('AI meal plan refreshed', `Calibrated for ${dietPref} · ${healthFocus}`)
    }
  }

  return (
    <div className="dw-animate-pop-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--dw-text-primary)]">
            Diet &amp; Snap Food AI
          </h2>
          <p className="text-xs text-[var(--dw-text-secondary)]">
            Personalized low-GI meal recommendations and instant food photo nutrition analysis.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={ROUTES.DIET_EXPLORE}>
            <Button variant="secondary" size="sm" leftIcon={<Search className="h-3.5 w-3.5" />}>
              Explore Foods
            </Button>
          </Link>
          <Link to={ROUTES.DIET_LOG}>
            <Button variant="secondary" size="sm" leftIcon={<ListChecks className="h-3.5 w-3.5" />}>
              Food Log
            </Button>
          </Link>
          <Link to={ROUTES.DIET_SUMMARY}>
            <Button variant="soft" size="sm" leftIcon={<PieChart className="h-3.5 w-3.5" />}>
              Nutrition Summary
            </Button>
          </Link>
        </div>
      </div>

      {/* 1. Snap Food AI Analyzer */}
      <Card>
        <CardHeader
          title="Snap Food Vision AI"
          description="Upload a meal photo to estimate calories, carbohydrates, protein, fat, and glycemic suitability."
          action={<Camera className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <Select
              label="Meal Window"
              value={snapMealType}
              options={MEAL_TYPES.map((m) => ({ label: m, value: m }))}
              onChange={(e) => setSnapMealType(e.target.value)}
              containerClassName="w-44"
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handleFileChange(e.target.files?.[0])
                e.target.value = ''
              }}
            />

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                void handleFileChange(e.target.files?.[0])
                e.target.value = ''
              }}
            />

            <Button
              variant="primary"
              pill
              shimmer
              loading={snapFoodState.isAnalyzing}
              leftIcon={<Camera className="h-4 w-4" />}
              onClick={() => cameraInputRef.current?.click()}
            >
              {snapFoodState.isAnalyzing
                ? `Analyzing (${snapFoodState.uploadProgress}%)...`
                : 'Take Photo'}
            </Button>

            <Button
              variant="secondary"
              pill
              loading={snapFoodState.isAnalyzing}
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Gallery Upload
            </Button>
          </div>

          {snapFoodState.errorMessage && (
            <AuthAlert tone="error" message={snapFoodState.errorMessage} />
          )}

          {snapFoodState.result && (
            <div className="rounded-2xl border border-[var(--dw-brand-soft-border)] bg-[var(--dw-brand-soft-bg)]/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-[var(--dw-text-primary)]">
                    {snapFoodState.result.dish_name}
                  </h4>
                  <p className="text-xs text-[var(--dw-text-secondary)]">
                    {snapFoodState.result.health_reason}
                  </p>
                </div>
                <Badge tone="success" dot>
                  Health Score: {snapFoodState.result.health_score}/10
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 text-xs">
                <div className="rounded-xl bg-[var(--dw-surface-card)] p-2.5">
                  <p className="text-[var(--dw-text-muted)]">Calories</p>
                  <p className="font-bold text-[var(--dw-text-primary)]">
                    {snapFoodState.result.calories} kcal
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--dw-surface-card)] p-2.5">
                  <p className="text-[var(--dw-text-muted)]">Carbs</p>
                  <p className="font-bold text-[var(--dw-text-primary)]">
                    {snapFoodState.result.carbs_g}g
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--dw-surface-card)] p-2.5">
                  <p className="text-[var(--dw-text-muted)]">Protein</p>
                  <p className="font-bold text-[var(--dw-text-primary)]">
                    {snapFoodState.result.protein_g}g
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--dw-surface-card)] p-2.5">
                  <p className="text-[var(--dw-text-muted)]">Fat</p>
                  <p className="font-bold text-[var(--dw-text-primary)]">
                    {snapFoodState.result.fat_g}g
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--dw-surface-card)] p-2.5">
                  <p className="text-[var(--dw-text-muted)]">Fiber</p>
                  <p className="font-bold text-[var(--dw-text-primary)]">
                    {snapFoodState.result.fiber_g}g
                  </p>
                </div>
              </div>

              {spikeSim && (
                <div className="rounded-xl border border-purple-500/35 bg-[var(--dw-surface-card)] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[var(--dw-text-primary)]">
                      Pre-Meal Spike &amp; Walk-Balance
                    </p>
                    <Badge
                      tone={
                        spikeSim.risk_tier === 'Controlled'
                          ? 'success'
                          : spikeSim.risk_tier === 'High Spike Alert'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {spikeSim.risk_tier || 'Moderate Spike'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-rose-500/10 p-2.5">
                      <p className="text-[10px] text-[var(--dw-text-secondary)]">Eat As-Is Peak</p>
                      <p className="text-sm font-extrabold text-rose-500">
                        {spikeSim.projected_peak_as_is ?? 0} mg/dL
                      </p>
                    </div>
                    <div className="rounded-lg bg-emerald-500/10 p-2.5">
                      <p className="text-[10px] text-[var(--dw-text-secondary)]">
                        After {spikeSim.required_walk_mins ?? 0}m Walk
                      </p>
                      <p className="text-sm font-extrabold text-emerald-500">
                        {spikeSim.projected_peak_after_walk ?? 0} mg/dL
                      </p>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[var(--dw-text-primary)]">
                    {spikeSim.walk_balance_advice}
                  </p>
                  {(spikeSim.required_walk_mins ?? 0) > 0 && (
                    <Button
                      size="sm"
                      pill
                      shimmer
                      onClick={async () => {
                        await handleLogAnalyzedMeal()
                        navigate(
                          `${ROUTES.ACTIVITY}?activity=Walking&duration=${spikeSim.required_walk_mins}&autostart=1`,
                        )
                      }}
                    >
                      Start {spikeSim.required_walk_mins} min Walk
                    </Button>
                  )}
                  <div className="rounded-lg bg-amber-500/12 p-2.5 text-[11px] font-medium text-[var(--dw-text-primary)]">
                    {(snapFoodState.result.carbs_g ?? 0) > 55
                      ? 'Smart Pairing: Add 1 cup of curd/raita or a bowl of keerai/vegetable poriyal, and reduce rice/roti by 25% to blunt the spike.'
                      : (snapFoodState.result.protein_g ?? 0) < 12
                        ? 'Smart Pairing: Pair this meal with boiled eggs, paneer, or sprouts to add protein and slow glucose absorption.'
                        : 'Smart Pairing: Well-balanced plate! Add a small cucumber/tomato salad for extra fiber.'}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={clearSnapFoodResult}>
                  Dismiss
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  pill
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  onClick={() => void handleLogAnalyzedMeal()}
                >
                  Log Analyzed Meal
                </Button>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      {/* 2. AI Calibration Bar */}
      <Card>
        <CardHeader
          title="Personalize AI Recommendations"
          action={<Sparkles className="h-4 w-4 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="grid gap-3 sm:grid-cols-4 items-end">
          <Input
            label="Current Glucose"
            type="number"
            unit="mg/dL"
            placeholder={String(aiState.activeGlucose ?? 110)}
            value={glucoseInput}
            onChange={(e) => setGlucoseInput(e.target.value)}
          />
          <Select
            label="Diet Preference"
            value={dietPref}
            options={DIET_PREFS.map((d) => ({ label: d, value: d }))}
            onChange={(e) => setDietPref(e.target.value)}
          />
          <Select
            label="Health Focus"
            value={healthFocus}
            options={HEALTH_FOCUSES.map((f) => ({ label: f, value: f }))}
            onChange={(e) => setHealthFocus(e.target.value)}
          />
          <Button
            variant="primary"
            loading={aiState.isUpdatingInputs}
            onClick={() => void handleUpdateInputs()}
          >
            Refresh AI Plan
          </Button>
        </CardBody>
      </Card>

      {aiState.errorMessage && <AuthAlert tone="error" message={aiState.errorMessage} />}

      {/* 3. AI Recommendations Grid */}
      {aiState.isLoading && !aiState.data ? (
        <SkeletonStatGrid count={4} />
      ) : !aiState.data || aiState.data.recommendations.length === 0 ? (
        <EmptyState
          icon={<Utensils className="h-5 w-5" />}
          title="No AI recommendations available"
          description="Explore our full nutrition catalog or refresh your health inputs above."
          action={
            <Button size="sm" onClick={() => navigate(ROUTES.DIET_EXPLORE)}>
              Explore Food Catalog
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {aiState.data.recommendations.map((food) => (
            <Card key={`${food.id}-${food.title}`} className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--dw-text-primary)]">{food.title}</h3>
                    <p className="text-[11px] text-[var(--dw-text-muted)]">
                      {food.category} · {food.diet_type} · {food.portion}
                    </p>
                  </div>
                  <Badge tone="brand">{food.calories_label}</Badge>
                </div>

                <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
                  {food.recommendation_reason}
                </p>

                <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--dw-text-muted)]">
                  <span>Carbs: {food.carbs_g}g</span>
                  <span>· Protein: {food.protein_g}g</span>
                  <span>· Fiber: {food.fibre_g}g</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--dw-border)] pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    navigate(`/app/diet/food/${food.id}?name=${encodeURIComponent(food.title)}`)
                  }
                >
                  Details
                </Button>
                <Button
                  variant="soft"
                  size="sm"
                  loading={loggingId === food.id}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={async () => {
                    setLoggingId(food.id)
                    const ok = await logMeal({
                      meal_category: food.category || 'Lunch',
                      food_name: food.title,
                      portion: food.portion || '1 serving',
                      calories: food.calories ?? 0,
                      carbs_g: food.carbs_g,
                      protein_g: food.protein_g,
                      fat_g: food.fat_g,
                    })
                    setLoggingId(null)
                    if (ok) toast.success('Meal logged', `${food.title} added to your log.`)
                  }}
                >
                  Log Meal
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {aiState.isLoading && aiState.data && <Skeleton className="h-12 w-full" />}
    </div>
  )
}

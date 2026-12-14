import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Camera, Footprints, Loader2, Sparkles, Upload, Utensils, X } from 'lucide-react'
import { resizeImageForVision } from '@/utils/imageResize'

interface PreMealVisionResult {
  is_food?: boolean
  food_items?: string
  calories?: number
  carbs_g?: number
  fiber_g?: number
  net_carbs_g?: number
  protein_g?: number
  fat_g?: number
  gi_tier?: number
  desi_plate_swap?: string
}

interface PreMealSimulationResult {
  risk_tier?: string
  projected_peak_as_is?: number
  projected_peak_after_walk?: number
  required_walk_mins?: number
  needs_portion_swap_also?: boolean
  projected_peak_swap_plus_15m_walk?: number
  walk_balance_advice?: string
}

interface PreMealSpikeModalProps {
  open: boolean
  onClose: () => void
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/diawell_backend'

export function PreMealSpikeModal({ open, onClose }: PreMealSpikeModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [statusText, setStatusText] = useState('Scanning plate nutrients...')
  const [isNotFood, setIsNotFood] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [vision, setVision] = useState<PreMealVisionResult | null>(null)
  const [sim, setSim] = useState<PreMealSimulationResult | null>(null)

  useEffect(() => {
    if (!open) return
    fetch(`${API_BASE}/diet/pre_meal_warmup.php`, { method: 'POST' }).catch(() => {
      // Ignore warmup errors if offline
    })
  }, [open])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  if (!open) return null

  const handleFile = async (file: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(URL.createObjectURL(file))
    setIsLoading(true)
    setStatusText('Scanning plate nutrients...')
    setIsNotFood(false)
    setErrorMsg(null)
    setVision(null)
    setSim(null)

    try {
      const resizedBlob = await resizeImageForVision(file, 640, 0.85)
      const formData = new FormData()
      formData.append('image', resizedBlob, 'plate.jpg')

      const scanRes = await fetch(`${API_BASE}/diet/pre_meal_scan.php`, {
        method: 'POST',
        body: formData,
      })

      if (scanRes.status === 422) {
        setIsNotFood(true)
        setIsLoading(false)
        return
      }

      if (!scanRes.ok) {
        const errJson = await scanRes.json().catch(() => null)
        throw new Error(errJson?.detail || `Vision scan failed (${scanRes.status})`)
      }

      const visionData = (await scanRes.json()) as PreMealVisionResult
      if (visionData.is_food === false) {
        setIsNotFood(true)
        setIsLoading(false)
        return
      }
      setVision(visionData)

      setStatusText('Calculating 90-min spike & walk balance...')
      const simRes = await fetch(`${API_BASE}/diet/pre_meal_simulate.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: Number(localStorage.getItem('user_id') || 1),
          food_items: visionData.food_items ?? '',
          carbs_g: visionData.carbs_g ?? 0,
          fiber_g: visionData.fiber_g ?? 0,
          net_carbs_g: visionData.net_carbs_g ?? 0,
          protein_g: visionData.protein_g ?? 0,
          fat_g: visionData.fat_g ?? 0,
          gi_tier: visionData.gi_tier ?? 2,
        }),
      })

      if (simRes.status === 422) {
        setIsNotFood(true)
        setIsLoading(false)
        return
      }

      const simJson = await simRes.json()
      if (!simRes.ok || !simJson?.data?.simulation) {
        throw new Error(simJson?.message || `Simulation failed (${simRes.status})`)
      }
      setSim(simJson.data.simulation as PreMealSimulationResult)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze meal photo.')
    } finally {
      setIsLoading(false)
    }
  }

  const riskTier = sim?.risk_tier || 'Moderate Spike'
  const badgeClasses =
    riskTier === 'Controlled'
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : riskTier === 'High Spike Alert'
        ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
        : 'bg-amber-500/15 text-amber-400 border-amber-500/30'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-purple-500/30 bg-[#141124] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Sparkles className="h-5 w-5 text-cyan-400" />
              Pre-Meal Spike Check
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Scan your plate before eating to predict 90-min glucose &amp; walk-to-balance mins
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void handleFile(f)
          }}
        />

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const f = e.dataTransfer.files?.[0]
            if (f) void handleFile(f)
          }}
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-purple-400/40 bg-purple-500/5 p-5 text-center transition hover:border-cyan-400/60 hover:bg-purple-500/10"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Meal preview"
              className="mb-3 max-h-40 rounded-xl object-cover shadow-md"
            />
          ) : (
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-purple-600/20 text-purple-300">
              <Camera className="h-6 w-6" />
            </div>
          )}
          <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <Upload className="h-4 w-4 text-cyan-400" />
            {previewUrl ? 'Tap or drop to scan another photo' : 'Upload or capture meal photo'}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Resized automatically to 640px for fast AI vision
          </p>
        </div>

        {isLoading && (
          <div className="mt-4 flex items-center justify-center gap-2.5 rounded-2xl border border-purple-500/20 bg-white/5 p-4 text-sm text-purple-200">
            <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
            <span>{statusText}</span>
          </div>
        )}

        {isNotFood && (
          <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h3 className="text-sm font-bold">Food Not Found / Unspecified</h3>
            </div>
            <p className="mt-1.5 text-xs text-slate-200">
              No edible food or drink was detected in this photo. Please upload a clear photo of
              your meal.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 w-full rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Try Another Photo
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        {vision && sim && !isNotFood && (
          <div className="mt-4 space-y-3 rounded-2xl border border-purple-500/30 bg-white/5 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">{vision.food_items}</h3>
                <p className="text-xs text-slate-400">
                  Net Carbs: {vision.net_carbs_g ?? 0} g • {vision.calories ?? 0} kcal
                </p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeClasses}`}
              >
                {riskTier}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3">
                <p className="text-[11px] text-slate-300">Eat As-Is Peak</p>
                <p className="mt-0.5 text-lg font-extrabold text-rose-400">
                  {sim.projected_peak_as_is ?? 0} mg/dL
                </p>
              </div>
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3">
                <p className="text-[11px] text-slate-300">
                  After {sim.required_walk_mins ?? 0}m Walk
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-emerald-400">
                  {sim.projected_peak_after_walk ?? 0} mg/dL
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-purple-500/30 bg-purple-600/15 p-3">
              <Footprints className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
              <p className="text-xs font-medium text-slate-100">{sim.walk_balance_advice}</p>
            </div>

            {vision.desi_plate_swap && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="text-xs text-amber-100">
                  <span className="font-bold">Desi Plate Swap: </span>
                  {vision.desi_plate_swap}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

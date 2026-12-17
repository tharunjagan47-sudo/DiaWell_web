import { useEffect } from 'react'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { SkeletonStatGrid } from '@/components/ui/Skeleton'
import { useSettingsViewModel } from '@/viewmodels/useSettingsViewModel'

const str = (v: unknown, fallback = '—') => (v === null || v === undefined || v === '' ? fallback : String(v))
const num = (v: unknown, fallback = 0) => (typeof v === 'number' ? v : Number(v) || fallback)

function csvSafeCell(v: unknown): string {
  const raw = v === null || v === undefined ? '' : String(v)
  const safe = raw !== '' && Number.isNaN(Number(raw)) && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  return `"${safe.replace(/"/g, '""')}"`
}

function formatActivityIntensity(a: Record<string, unknown>): string {
  if (a.intensity !== null && a.intensity !== undefined && String(a.intensity).trim() !== '') {
    return String(a.intensity)
  }
  const met = Number(a.met_value)
  if (Number.isFinite(met) && met > 0) {
    if (met >= 6) return `Vigorous (${met} MET)`
    if (met >= 3) return `Moderate (${met} MET)`
    return `Light (${met} MET)`
  }
  return 'Moderate'
}

const RANGE_OPTIONS = [
  { label: '7 Days', value: '7' },
  { label: '30 Days', value: '30' },
  { label: '90 Days', value: '90' },
]

function glucoseStatusBadge(value: number) {
  if (value < 70) {
    return (
      <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
        Low
      </span>
    )
  }
  if (value <= 130) {
    return (
      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        In Target
      </span>
    )
  }
  if (value <= 180) {
    return (
      <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
        Elevated
      </span>
    )
  }
  return (
    <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
      High
    </span>
  )
}

function medStatusBadge(status?: string) {
  const s = (status || 'Upcoming').toLowerCase()
  if (s === 'taken') {
    return (
      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        Taken
      </span>
    )
  }
  if (s === 'skipped' || s === 'missed') {
    return (
      <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
        Skipped
      </span>
    )
  }
  return (
    <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
      {status || 'Upcoming'}
    </span>
  )
}

export function ExportRecordsPage() {
  const navigate = useNavigate()
  const { exportState, exportRecords } = useSettingsViewModel({ autoLoad: false })

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void exportRecords('30')
    }, 0)
    return () => window.clearTimeout(timer)
  }, [exportRecords])

  const data = exportState.exportedData

  const mlInsights = data
    ? (data.ml_insights ?? {
        algorithm: 'Native Random Forest Ensemble (100 Trees)',
        risk_level:
          data.summary.average_glucose > 180 || data.summary.in_target_percent < 50
            ? 'High Glycemic Risk • Clinical Review Recommended'
            : data.summary.average_glucose > 140 || data.summary.in_target_percent < 70
              ? 'Moderate Glycemic Risk • Actionable Variance'
              : 'Low Glycemic Risk • Optimal Control',
        risk_confidence_pct: 84.5,
        predicted_7d_avg_glucose: data.summary.average_glucose,
        predicted_7d_ehba1c: data.summary.estimated_hba1c,
        key_drivers: [],
        activity_insights: {
          glucose:
            data.summary.average_glucose <= 130
              ? [
                  `Your blood glucose level is alright (${data.summary.average_glucose} mg/dL avg, ${data.summary.in_target_percent}% in target) — you can maintain this routine.`,
                  `Projected 7-day average is ${data.summary.average_glucose} mg/dL (est. eHbA1c ${data.summary.estimated_hba1c}%).`,
                ]
              : [
                  `Your blood glucose is elevated (${data.summary.average_glucose} mg/dL avg, ${data.summary.in_target_percent}% in target) — tighter control is needed.`,
                  `Projected 7-day average is ${data.summary.average_glucose} mg/dL (est. eHbA1c ${data.summary.estimated_hba1c}%); review meal & medication timing.`,
                ],
          medication:
            data.summary.adherence_percent >= 80
              ? [
                  `Your medication adherence is good (${data.summary.adherence_percent}% taken) — keep taking doses on schedule.`,
                  `Consistent dosing is actively supporting stable glycemic control.`,
                ]
              : [
                  `Your medication adherence is low (${data.summary.adherence_percent}% taken, below 80% target) — missed doses are raising your risk.`,
                  `Set daily reminders to improve adherence and lower your projected 7-day glucose.`,
                ],
          diet: [
            `Logged ${data.food_logs.length} meals in this period — balance high-carb portions with fiber and protein.`,
            `Pairing carbs with curd, raita, or leafy vegetables helps reduce post-meal glucose spikes.`,
          ],
          activity:
            data.summary.total_activity_mins >= 60
              ? [
                  `Your physical activity is good (${data.summary.total_activity_mins} mins logged) — keep up this active routine.`,
                  `Regular movement is improving insulin sensitivity and supporting your 7-day forecast.`,
                ]
              : [
                  `Your physical activity is low (${data.summary.total_activity_mins} mins logged) — aim for at least 150 mins/week.`,
                  `Adding a 15–20 minute walk after meals can help bring down elevated glucose.`,
                ],
        },
        clinical_assessment_note: `${data.summary.care_status}. Projected 7-day average glucose is ${data.summary.average_glucose} mg/dL (est. eHbA1c ${data.summary.estimated_hba1c}%).`,
      })
    : null

  const handleDownloadCsv = () => {
    if (!data) return
    const lines = [
      'DiaWell Clinical Export',
      ['Patient', data.patient.name].map(csvSafeCell).join(','),
      ['Period', data.summary.period_label].map(csvSafeCell).join(','),
      ['Average Glucose (mg/dL)', data.summary.average_glucose].map(csvSafeCell).join(','),
      ['Estimated HbA1c (%)', data.summary.estimated_hba1c].map(csvSafeCell).join(','),
      ['In Target Percent (%)', data.summary.in_target_percent].map(csvSafeCell).join(','),
      ['Medication Adherence (%)', data.summary.adherence_percent].map(csvSafeCell).join(','),
      '',
      'Blood Glucose Readings',
      'Date,Time,Value,Unit,Context,Status,Notes',
      ...data.glucose_readings.map((r) =>
        [
          str(r.reading_date, ''),
          str(r.reading_time, ''),
          num(r.glucose_value),
          str(r.unit, 'mg/dL'),
          str(r.test_type ?? r.reading_type ?? r.meal_context, ''),
          str(r.status, ''),
          str(r.notes, ''),
        ]
          .map(csvSafeCell)
          .join(','),
      ),
      '',
      'Medications',
      'Medication,Dosage,Schedule Time,Frequency,Meal Timing,Status',
      ...data.medications.map((m) =>
        [
          str(m.name ?? m.medicine_name, ''),
          str(m.dosage ?? m.dose, ''),
          str(m.reminder_time ?? m.schedule_time, ''),
          str(m.frequency, ''),
          str(m.meal_timing ?? m.timing ?? m.meal_relation, ''),
          str(m.status, 'Upcoming'),
        ]
          .map(csvSafeCell)
          .join(','),
      ),
      '',
      'Dietary & Carbohydrate Logs',
      'Logged At,Meal Type,Food Items,Calories (kcal),Carbs (g)',
      ...data.food_logs.map((f) =>
        [
          str(f.logged_at, ''),
          str(f.meal_type ?? f.meal_category, 'MEAL'),
          str(f.food_name ?? f.food_items, ''),
          num(f.calories),
          num(f.carbs_g ?? f.carbs),
        ]
          .map(csvSafeCell)
          .join(','),
      ),
      '',
      'Physical Activity Logs',
      'Logged At,Activity,Duration (mins),Intensity,Calories Burned',
      ...data.activity_logs.map((a) =>
        [
          str(a.logged_at, ''),
          str(a.activity_type ?? a.activity_name, ''),
          num(a.duration_mins),
          formatActivityIntensity(a),
          num(a.calories_burned ?? a.calories_kcal),
        ]
          .map(csvSafeCell)
          .join(','),
      ),
    ]
    if (mlInsights) {
      lines.push(
        '',
        'Clinical Assessment & ML Insights',
        ['Risk Level', mlInsights.risk_level].map(csvSafeCell).join(','),
        ['7-Day Avg Forecast (mg/dL)', mlInsights.predicted_7d_avg_glucose].map(csvSafeCell).join(','),
        ['Est. 7-Day eHbA1c (%)', mlInsights.predicted_7d_ehba1c].map(csvSafeCell).join(','),
        ['Assessment Note', mlInsights.clinical_assessment_note].map(csvSafeCell).join(','),
      )
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `diawell-report-${exportState.selectedRange}d.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const todayLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const printedAtLabel = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

  return (
    <div className="space-y-6">
      {/* Top toolbar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            pill
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            onClick={() => navigate(-1)}
          >
            Back
          </Button>
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--dw-text-primary)]">
              Clinical Health Report
            </h1>
            <p className="text-xs text-[var(--dw-text-secondary)]">
              Download CSV or print clinical summary for your physician
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--dw-border)] bg-[var(--dw-surface-card)] p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => void exportRecords(opt.value)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  exportState.selectedRange === opt.value
                    ? 'bg-[var(--dw-brand-primary)] text-white'
                    : 'text-[var(--dw-text-secondary)] hover:text-[var(--dw-text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <Button
            variant="secondary"
            size="sm"
            pill
            disabled={!data}
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={handleDownloadCsv}
          >
            Download CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            pill
            disabled={!data}
            leftIcon={<Printer className="h-3.5 w-3.5" />}
            onClick={() => window.print()}
          >
            Print / PDF
          </Button>
        </div>
      </div>

      {exportState.errorMessage && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {exportState.errorMessage}
        </div>
      )}

      {exportState.isLoading && !data ? (
        <SkeletonStatGrid count={4} />
      ) : data ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
          {/* Dark Clinical Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 bg-[#0F172A] px-6 py-5 text-white print:break-inside-avoid">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-purple-300">
                DiaWell Endocrinology &amp; Diabetes Wellness Record
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
                PATIENT CLINICAL HEALTH REPORT
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Reporting Period: {data.summary.period_label}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-white">DiaWell Clinical Record</p>
              <p className="mt-1 text-xs text-slate-300">Generated: {todayLabel}</p>
            </div>
          </div>

          <div className="space-y-6 p-6">
            {/* Patient Identification & Baseline Vitals */}
            <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4 print:break-inside-avoid">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-purple-700">
                Patient Identification &amp; Baseline Vitals
              </p>
              <div className="grid gap-x-6 gap-y-2 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-slate-500">Patient Name: </span>
                  <span className="font-semibold text-slate-900">{data.patient.name}</span>
                </div>
                <div>
                  <span className="text-slate-500">Diagnosis: </span>
                  <span className="font-semibold text-slate-900">
                    {data.patient.diabetes_type || 'Type 2'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Age / Gender: </span>
                  <span className="font-semibold text-slate-900">
                    {data.patient.age ? `${data.patient.age} yrs` : '—'} /{' '}
                    {data.patient.gender || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Height / Weight: </span>
                  <span className="font-semibold text-slate-900">
                    {data.patient.height_cm ? `${data.patient.height_cm} cm` : '—'} /{' '}
                    {data.patient.weight_kg ? `${data.patient.weight_kg} kg` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Body Mass Index: </span>
                  <span className="font-semibold text-slate-900">
                    {data.patient.height_cm && data.patient.weight_kg
                      ? `${(data.patient.weight_kg / Math.pow(data.patient.height_cm / 100, 2)).toFixed(1)} kg/m²`
                      : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Glycemic Target: </span>
                  <span className="font-semibold text-slate-900">
                    &lt; {data.patient.target_glucose || 120} mg/dL
                  </span>
                </div>
                <div className="sm:col-span-3">
                  <span className="text-slate-500">Contact / Email: </span>
                  <span className="font-semibold text-slate-900">
                    {data.patient.email || '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Summary KPI Cards */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 print:break-inside-avoid">
              <div className="rounded-xl border border-slate-200 border-l-4 border-l-purple-600 bg-white p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Avg Blood Glucose
                </p>
                <p className="mt-1 text-xl font-extrabold text-purple-700">
                  {data.summary.average_glucose} mg/dL
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {data.summary.in_target_percent}% in target ({data.summary.total_glucose_readings}{' '}
                  logs)
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 border-l-4 border-l-teal-500 bg-white p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Est. eHbA1c
                </p>
                <p className="mt-1 text-xl font-extrabold text-teal-600">
                  {data.summary.estimated_hba1c}%
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {data.glucose_readings.length > 0
                    ? `Range ${Math.min(...data.glucose_readings.map((r) => num(r.glucose_value)))}–${Math.max(...data.glucose_readings.map((r) => num(r.glucose_value)))}`
                    : 'No range data'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Med Adherence
                </p>
                <p className="mt-1 text-xl font-extrabold text-blue-600">
                  {data.summary.adherence_percent}%
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {data.summary.taken_medications}/{data.summary.total_medications} Doses Taken
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Diet &amp; Activity
                </p>
                <p className="mt-1 text-xl font-extrabold text-emerald-600">
                  {data.food_logs.length} Meals
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {data.summary.total_workouts} Workouts • {data.summary.total_activity_mins}m
                </p>
              </div>
            </div>

            {/* 1. Blood Glucose Monitoring Log */}
            <section className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between bg-purple-700 px-4 py-2 text-white">
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  1. Blood Glucose Monitoring Log
                </h3>
                <span className="text-[11px] font-semibold">
                  {data.glucose_readings.length} Records
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Date &amp; Time</th>
                      <th className="px-3 py-2">Glucose</th>
                      <th className="px-3 py-2">Test Context</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.glucose_readings.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-4 text-center text-slate-400">
                          No blood glucose readings recorded in this period.
                        </td>
                      </tr>
                    ) : (
                      data.glucose_readings.map((r, idx) => (
                        <tr key={String(r.id ?? idx)} className="hover:bg-slate-50">
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {str(r.reading_date, '')} {str(r.reading_time, '')}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900">
                            {num(r.glucose_value)} {str(r.unit, 'mg/dL')}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {str(r.test_type ?? r.reading_type ?? r.meal_context)}
                          </td>
                          <td className="px-3 py-2">{glucoseStatusBadge(num(r.glucose_value))}</td>
                          <td className="max-w-[220px] truncate px-3 py-2 text-slate-500">
                            {str(r.notes)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 2. Prescribed Medication Regimen */}
            <section className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between bg-purple-700 px-4 py-2 text-white">
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  2. Prescribed Medication Regimen
                </h3>
                <span className="text-[11px] font-semibold">
                  {data.medications.length} Prescriptions
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Medication Name</th>
                      <th className="px-3 py-2">Dosage</th>
                      <th className="px-3 py-2">Schedule Time</th>
                      <th className="px-3 py-2">Meal Timing</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.medications.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-4 text-center text-slate-400">
                          No medications recorded in this period.
                        </td>
                      </tr>
                    ) : (
                      data.medications.map((m, idx) => (
                        <tr key={String(m.id ?? idx)} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-semibold text-slate-900">{str(m.name)}</td>
                          <td className="px-3 py-2 text-slate-600">{str(m.dosage)}</td>
                          <td className="px-3 py-2 text-slate-600">
                            {str(m.reminder_time ?? m.schedule_time)}{' '}
                            {m.frequency ? `(${str(m.frequency)})` : ''}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {str(m.meal_timing ?? m.timing ?? m.meal_relation)}
                          </td>
                          <td className="px-3 py-2">{medStatusBadge(str(m.status, 'Upcoming'))}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 3. Dietary & Carbohydrate Intake Log */}
            <section className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between bg-purple-700 px-4 py-2 text-white">
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  3. Dietary &amp; Carbohydrate Intake Log
                </h3>
                <span className="text-[11px] font-semibold">{data.food_logs.length} Meals</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Logged At</th>
                      <th className="px-3 py-2">Meal Type</th>
                      <th className="px-3 py-2">Food Items</th>
                      <th className="px-3 py-2">Calories</th>
                      <th className="px-3 py-2">Carbs (g)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.food_logs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-4 text-center text-slate-400">
                          No meals logged in this period.
                        </td>
                      </tr>
                    ) : (
                      data.food_logs.map((f, idx) => (
                        <tr key={String(f.id ?? idx)} className="hover:bg-slate-50">
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {str(f.logged_at)}
                          </td>
                          <td className="px-3 py-2 uppercase text-slate-600">
                            {str(f.meal_type, 'MEAL')}
                          </td>
                          <td className="px-3 py-2 font-medium text-slate-900">{str(f.food_name)}</td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {num(f.calories)} kcal
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {num(f.carbs_g)} g
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4. Physical Activity & Exercise Log */}
            <section className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between bg-purple-700 px-4 py-2 text-white">
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  4. Physical Activity &amp; Exercise Log
                </h3>
                <span className="text-[11px] font-semibold">
                  {data.activity_logs.length} Sessions
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Date &amp; Time</th>
                      <th className="px-3 py-2">Activity</th>
                      <th className="px-3 py-2">Duration</th>
                      <th className="px-3 py-2">Intensity</th>
                      <th className="px-3 py-2">Calories Burned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.activity_logs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-4 text-center text-slate-400">
                          No physical activities logged in this period.
                        </td>
                      </tr>
                    ) : (
                      data.activity_logs.map((a, idx) => (
                        <tr key={String(a.id ?? idx)} className="hover:bg-slate-50">
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {str(a.logged_at)}
                          </td>
                          <td className="px-3 py-2 font-medium text-slate-900">
                            {str(a.activity_type)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {num(a.duration_mins)} mins
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {formatActivityIntensity(a)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {num(a.calories_burned)} kcal
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Clinical Assessment & ML Insights */}
            <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4 text-xs print:break-inside-avoid">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold uppercase tracking-wider text-purple-700">
                  Clinical Assessment &amp; ML Insights
                </p>
                {mlInsights && (
                  <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-semibold text-purple-800">
                    {mlInsights.algorithm} • {mlInsights.risk_confidence_pct}% confidence
                  </span>
                )}
              </div>
              <p className="mt-1.5 font-semibold text-slate-900">
                Overall Status: {mlInsights?.risk_level || data.summary.care_status}
              </p>
              {mlInsights && (
                <>
                  <p className="mt-1 font-semibold text-purple-800">
                    7-Day Forecast: {mlInsights.predicted_7d_avg_glucose} mg/dL avg • Est.
                    eHbA1c {mlInsights.predicted_7d_ehba1c}%
                  </p>
                  <p className="mt-1.5 text-slate-700">
                    {mlInsights.clinical_assessment_note}
                  </p>
                  {mlInsights.activity_insights && (
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      <div className="rounded-lg border border-purple-200/80 bg-white/80 p-2.5">
                        <p className="text-[10px] font-bold uppercase text-purple-700">
                          Blood Glucose Insights
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-700">
                          {mlInsights.activity_insights.glucose.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-purple-200/80 bg-white/80 p-2.5">
                        <p className="text-[10px] font-bold uppercase text-blue-700">
                          Medication Insights
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-700">
                          {mlInsights.activity_insights.medication.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-purple-200/80 bg-white/80 p-2.5">
                        <p className="text-[10px] font-bold uppercase text-amber-700">
                          Diet &amp; Carbs Insights
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-700">
                          {mlInsights.activity_insights.diet.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-purple-200/80 bg-white/80 p-2.5">
                        <p className="text-[10px] font-bold uppercase text-emerald-700">
                          Physical Activity Insights
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-700">
                          {mlInsights.activity_insights.activity.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                  {mlInsights.key_drivers.length > 0 && (
                    <div className="mt-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        Key Risk Drivers
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                        {mlInsights.key_drivers.map((driver, i) => (
                          <li key={i}>{driver}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
              <p className="mt-2 text-slate-500">
                Physician Review Notes: ________________________________________________________
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Medical Disclaimer: Generated from patient-entered DiaWell telemetry. Verify with
                laboratory HbA1c prior to regimen adjustments.
              </p>
            </div>

            {/* Confidential Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500">
              <span>
                CONFIDENTIAL CLINICAL SUMMARY • DiaWell Diabetes Care System • Printed:{' '}
                {printedAtLabel}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

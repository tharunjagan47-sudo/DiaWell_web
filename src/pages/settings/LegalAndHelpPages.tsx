import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  Mail,
  Shield,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { ROUTES } from '@/routes/routeCatalog'

const ESSENTIAL_FAQS = [
  {
    q: 'How do I log blood glucose?',
    a: 'Open Glucose from the Dashboard or sidebar, enter your reading (20–700 mg/dL), select Fasting, Pre-Meal, Post-Meal, or Bedtime, and save. Your trend curve and dashboard metrics update automatically.',
  },
  {
    q: 'How do I manage medication and meal reminders?',
    a: 'Go to Settings > Notification Preferences to toggle medication reminders, meal logging nudges, glucose check-in alerts, and weekly report summaries.',
  },
  {
    q: 'How are food and activity suggestions generated?',
    a: 'Recommendations are tailored by DIVA AI using your preferred diet, food allergies, diabetes type, and latest blood glucose levels configured in your profile.',
  },
  {
    q: 'Is my health data private and synced across devices?',
    a: 'Yes. Your DiaWell web and Android accounts share the same secure database. You can export your medical records or permanently delete your account anytime from Settings.',
  },
] as const

const PRIVACY_SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'We collect personal details (such as name, email, age, height, and weight), glucose readings, meal logs, workout records, and medication schedules entered by you to provide tracking features.',
  },
  {
    title: '2. How We Use Your Data',
    body: 'Your information is used solely to calculate health summaries, generate personalized meal and activity suggestions, and display timely medication reminders.',
  },
  {
    title: '3. Data Storage & Security',
    body: 'We implement industry-standard encryption protocols in transit and secure password hashing on server storage to protect your sensitive health logs against unauthorized access.',
  },
  {
    title: '4. AI Features & Privacy',
    body: 'AI-assisted meal, activity, and DIVA chat suggestions use your active clinical context locally via our backend AI pipeline. We never sell or share your personal health data with third parties.',
  },
  {
    title: '5. Your Rights & Data Control',
    body: 'You can inspect, export (CSV/PDF), reset your health logs, or permanently delete your DiaWell account and all associated records at any time from Settings.',
  },
] as const

const TERMS_SECTIONS = [
  {
    title: '1. Medical Disclaimer',
    body: 'DiaWell provides general wellness tracking, self-logging, and meal ideas. DiaWell is NOT a medical device, diagnosis tool, or substitute for professional healthcare advice. Always consult your doctor or clinician regarding medical conditions or medication adjustments.',
  },
  {
    title: '2. User Responsibilities',
    body: 'You are responsible for maintaining the accuracy of information entered into the application and for keeping your account credentials and security PIN confidential.',
  },
  {
    title: '3. Acceptable Use',
    body: 'You agree to use DiaWell solely for personal, non-commercial health tracking purposes and in compliance with all applicable local laws.',
  },
  {
    title: '4. Intellectual Property',
    body: 'All software, branding, UI designs, graphics, and AI features in DiaWell are protected intellectual property owned by DiaWell Health.',
  },
  {
    title: '5. Limitation of Liability',
    body: 'DiaWell Health is not liable for clinical decisions made solely on self-logged metrics or AI-generated wellness tips. Seek immediate emergency medical attention for severe hypoglycemia or hyperglycemia.',
  },
] as const

export function HelpSupportPage() {
  const navigate = useNavigate()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => navigate(ROUTES.SETTINGS)}
      >
        Back to Settings
      </Button>

      <Card>
        <CardHeader
          title="Help &amp; Support"
          description="Frequently asked questions, DIVA AI assistance, and clinical support channels."
          action={<HelpCircle className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-3">
          {ESSENTIAL_FAQS.map((faq, idx) => {
            const expanded = openFaq === idx
            return (
              <div
                key={faq.q}
                className="rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/45 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-[var(--dw-text-primary)] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {expanded ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[var(--dw-text-muted)]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[var(--dw-text-muted)]" />
                  )}
                </button>
                {expanded && (
                  <p className="border-t border-[var(--dw-border)] px-4 py-3 text-xs leading-relaxed text-[var(--dw-text-secondary)]">
                    {faq.a}
                  </p>
                )}
              </div>
            )
          })}
        </CardBody>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--dw-text-primary)]">
              <Bot className="h-4 w-4 text-[var(--dw-brand-primary)]" />
              <span>Ask DIVA AI</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
              Get instant answers about your glucose readings, diet options, and daily routine.
            </p>
            <Link to={ROUTES.ASSISTANT} className="inline-block">
              <Button variant="primary" size="sm" pill shimmer>
                Open DIVA AI
              </Button>
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--dw-text-primary)]">
              <Mail className="h-4 w-4 text-[var(--dw-brand-primary)]" />
              <span>Contact Support</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">
              Need account or sync assistance? Reach our support team directly via email.
            </p>
            <a href="mailto:support@diawell.health?subject=DiaWell%20Web%20Support">
              <Button variant="secondary" size="sm">
                support@diawell.health
              </Button>
            </a>
          </CardBody>
        </Card>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--dw-warning-border)] bg-[var(--dw-warning-bg)] p-4 text-xs text-[var(--dw-warning-text)]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">
          <strong>Emergency Notice:</strong> DiaWell is not an emergency service. If you experience
          severe hypoglycemia (&lt;54 mg/dL) or diabetic ketoacidosis symptoms, contact local
          emergency medical services immediately.
        </p>
      </div>
    </div>
  )
}

export function PrivacyPolicyPage() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => navigate(-1)}
      >
        Back
      </Button>
      <Card>
        <CardHeader
          title="DiaWell Privacy Policy"
          description="How DiaWell collects, protects, and lets you control your clinical health data."
          action={<Shield className="h-5 w-5 text-[var(--dw-success)]" />}
        />
        <CardBody className="space-y-4">
          {PRIVACY_SECTIONS.map((sec) => (
            <div
              key={sec.title}
              className="rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/45 p-4 space-y-1.5"
            >
              <h3 className="text-xs font-bold text-[var(--dw-text-primary)]">{sec.title}</h3>
              <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">{sec.body}</p>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  )
}

export function TermsOfUsePage() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => navigate(-1)}
      >
        Back
      </Button>
      <Card>
        <CardHeader
          title="DiaWell Terms of Use"
          description="Guidelines, medical disclaimer, and service terms for using DiaWell."
          action={<FileText className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-4">
          {TERMS_SECTIONS.map((sec) => (
            <div
              key={sec.title}
              className="rounded-xl border border-[var(--dw-border)] bg-[var(--dw-bg-secondary)]/45 p-4 space-y-1.5"
            >
              <h3 className="text-xs font-bold text-[var(--dw-text-primary)]">{sec.title}</h3>
              <p className="text-xs leading-relaxed text-[var(--dw-text-secondary)]">{sec.body}</p>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  )
}

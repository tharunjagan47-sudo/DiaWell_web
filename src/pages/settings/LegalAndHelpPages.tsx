import { ArrowLeft, Bot, FileText, HelpCircle, Shield } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { ROUTES } from '@/routes/routeCatalog'

export function HelpSupportPage() {
  const navigate = useNavigate()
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
          action={<HelpCircle className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-4 text-xs leading-relaxed text-[var(--dw-text-secondary)]">
          <p>
            <strong>Syncing Android &amp; Web:</strong> Sign in with the same email and password
            used in DiaWell Android. All glucose logs, meal logs, medications, and profile settings
            sync directly with the DiaWell database.
          </p>
          <p>
            <strong>Need quick guidance?</strong> Ask Dr. JARVIS / DIVA AI for personalized
            diabetes-friendly meal ideas and trend explanations.
          </p>
          <Link to={ROUTES.ASSISTANT} className="inline-block">
            <Button variant="primary" size="sm" leftIcon={<Bot className="h-3.5 w-3.5" />}>
              Open DIVA AI
            </Button>
          </Link>
        </CardBody>
      </Card>
    </div>
  )
}

export function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader
          title="DiaWell Privacy Policy"
          action={<Shield className="h-5 w-5 text-[var(--dw-success)]" />}
        />
        <CardBody className="space-y-3 text-xs leading-relaxed text-[var(--dw-text-secondary)]">
          <p>
            DiaWell stores your clinical profile, glucose readings, meal logs, medication schedules,
            and workout history solely to power your personal diabetes management dashboard.
          </p>
          <p>
            You can export your complete clinical records or permanently delete your account and all
            associated logs at any time from Settings.
          </p>
        </CardBody>
      </Card>
    </div>
  )
}

export function TermsOfUsePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader
          title="DiaWell Terms of Use"
          action={<FileText className="h-5 w-5 text-[var(--dw-brand-primary)]" />}
        />
        <CardBody className="space-y-3 text-xs leading-relaxed text-[var(--dw-text-secondary)]">
          <p>
            DiaWell provides wellness tracking, nutrition estimates, and AI-assisted insights for
            informational support only. It does not replace professional medical advice, diagnosis,
            or emergency care.
          </p>
          <p>
            Always consult your physician or endocrinologist before adjusting medication dosages.
          </p>
        </CardBody>
      </Card>
    </div>
  )
}

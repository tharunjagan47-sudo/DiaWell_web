import { useState } from 'react'
import { CheckCircle2, PlusSquare, Share, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { isIosBrowser } from '@/utilities/pwa'

export function IosInstallPrompt({ fullWidth = false }: { fullWidth?: boolean }) {
  const [open, setOpen] = useState(false)

  if (!isIosBrowser()) {
    return null
  }

  return (
    <>
      <Button
        type="button"
        variant="soft"
        size={fullWidth ? 'md' : 'sm'}
        pill
        fullWidth={fullWidth}
        leftIcon={<Smartphone className="h-4 w-4" />}
        onClick={() => setOpen(true)}
      >
        Install on iPhone
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Install DiaWell on iPhone"
        description="Add DiaWell to your iPhone Home Screen for full-screen standalone access."
        icon={<Smartphone className="h-5 w-5" />}
        className="bg-[#0B0914] border-[#7C3AED]/40 text-white"
        footer={
          <Button variant="primary" pill shimmer fullWidth onClick={() => setOpen(false)}>
            Got It
          </Button>
        }
      >
        <ol className="space-y-3 text-xs">
          <li className="flex items-start gap-3 rounded-xl border border-[#7C3AED]/30 bg-[#151126] p-3">
            <Share className="mt-0.5 h-4 w-4 shrink-0 text-[#A855F7]" />
            <div>
              <p className="font-bold text-white">1. Tap the Share button</p>
              <p className="mt-0.5 text-violet-200/80">
                Tap the Share icon (square with upward arrow) in Safari&apos;s bottom bar.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-[#7C3AED]/30 bg-[#151126] p-3">
            <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#A855F7]" />
            <div>
              <p className="font-bold text-white">2. Select &ldquo;Add to Home Screen&rdquo;</p>
              <p className="mt-0.5 text-violet-200/80">
                Scroll down the share sheet and tap &ldquo;Add to Home Screen&rdquo;.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-[#7C3AED]/30 bg-[#151126] p-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
            <div>
              <p className="font-bold text-white">3. Tap &ldquo;Add&rdquo;</p>
              <p className="mt-0.5 text-violet-200/80">
                Tap &ldquo;Add&rdquo; in the top-right corner to install DiaWell on your home
                screen.
              </p>
            </div>
          </li>
        </ol>
      </Dialog>
    </>
  )
}

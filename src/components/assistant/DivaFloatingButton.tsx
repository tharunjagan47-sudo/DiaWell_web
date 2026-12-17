import { Mic } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ROUTES } from '@/routes/routeCatalog'
import { useChatViewModel } from '@/viewmodels/useChatViewModel'

/**
 * Floating DIVA Voice Robot launcher button anchored cleanly above the mobile dock.
 */
export function DivaFloatingButton() {
  const { pathname } = useLocation()
  const { isVoiceOverlayOpen, openVoiceOverlay } = useChatViewModel()

  if (isVoiceOverlayOpen || pathname === ROUTES.ASSISTANT) return null

  return (
    <button
      type="button"
      onClick={() => openVoiceOverlay({ autoListen: true })}
      aria-label="Open DIVA Voice Assistant"
      title="Talk to DIVA AI Voice Robot"
      className="group fixed right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+5.75rem)] z-30 md:right-6 md:bottom-6 flex items-center gap-2 rounded-full border border-purple-400/50 bg-[#161524]/90 p-1.5 pr-3.5 text-white shadow-[0_10px_28px_rgba(124,58,237,0.45)] backdrop-blur-md transition-transform hover:scale-105 active:scale-95 cursor-pointer print:hidden"
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A855F7] p-0.5">
        <img
          src="/diva/diva_avatar.png"
          alt="DIVA Robot"
          className="h-full w-full rounded-full object-cover"
        />
        <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-[#0F0E17] shadow">
          <Mic className="h-2.5 w-2.5" />
        </span>
      </span>
      <span className="text-left leading-tight">
        <span className="block text-xs font-extrabold tracking-tight">DIVA Voice</span>
        <span className="block text-[10px] text-purple-200/80">Tap to speak</span>
      </span>
    </button>
  )
}

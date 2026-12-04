import { useEffect, useRef, useState } from 'react'
import { cn } from '@/utilities/cn'
import type { DivaVoiceState } from '@/utilities/divaVoice'

export interface DivaRobotAvatarProps {
  voiceState: DivaVoiceState
  rmsLevel: number
  mouthOpenness?: number
  onOrbTap?: () => void
  size?: 'sm' | 'md' | 'lg'
  interactive?: boolean
  className?: string
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Animated full-body DIVA Robot with transparent video gesture crossfade when speaking,
 * procedural visor blinking, and interactive DW chest voice orb.
 */
export function DivaRobotAvatar({
  voiceState,
  rmsLevel,
  mouthOpenness = 0,
  onOrbTap,
  size = 'lg',
  interactive = true,
  className,
}: DivaRobotAvatarProps) {
  const isSpeaking = voiceState === 'speaking'
  const isListening = voiceState === 'listening'
  const isThinking = voiceState === 'thinking'

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [videoReady, setVideoReady] = useState(false)
  const [isBlinking, setIsBlinking] = useState(false)

  // Periodic natural eye blinking on the static cutout visor
  useEffect(() => {
    let blinkTimeout = 0
    const interval = window.setInterval(() => {
      setIsBlinking(true)
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(false)
      }, 170)
    }, 3400)

    return () => {
      window.clearInterval(interval)
      window.clearTimeout(blinkTimeout)
    }
  }, [])

  // Play/pause speaking gesture video with real-time chroma-key transparency on canvas
  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    let rafId = 0
    let active = true

    const renderKeyedFrame = () => {
      if (!active) return
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (ctx && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const targetW = 360
        const targetH = Math.round((video.videoHeight / video.videoWidth) * targetW)
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW
          canvas.height = targetH
        }
        ctx.drawImage(video, 0, 0, targetW, targetH)
        const img = ctx.getImageData(0, 0, targetW, targetH)
        const data = img.data

        for (let y = 0; y < targetH; y += 1) {
          const uvY = 1 - y / targetH
          const edgeBottom = smoothstep(0, 0.045, uvY)
          const edgeTop = smoothstep(0, 0.05, 1 - uvY)

          for (let x = 0; x < targetW; x += 1) {
            const idx = (y * targetW + x) * 4
            const r = data[idx] / 255
            const g = data[idx + 1] / 255
            const b = data[idx + 2] / 255
            const luma = r * 0.299 + g * 0.587 + b * 0.114
            const bodyEnergy = Math.max(r * 1.45, Math.max(g * 1.15, luma * 1.3))

            const uvX = x / targetW
            const vx = (uvX - 0.5) / 0.125
            const vy = (uvY - 0.7) / 0.12
            const inVisor = 1 - smoothstep(0.65, 1.0, Math.hypot(vx, vy))

            const key = smoothstep(0.14, 0.25, bodyEnergy)
            let alpha = Math.max(key, inVisor)

            const ox = (uvX - 0.5) / 0.49
            const oy = (uvY - 0.5) / 0.49
            const ovalMask = 1 - smoothstep(0.84, 1.0, Math.hypot(ox, oy))
            const watermarkMask =
              1 - smoothstep(0.89, 0.94, uvX) * (1 - smoothstep(0.12, 0.19, uvY))

            alpha *= ovalMask * edgeBottom * edgeTop * watermarkMask
            data[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
          }
        }

        ctx.putImageData(img, 0, 0)
      }

      if (!video.paused && !video.ended) {
        rafId = requestAnimationFrame(renderKeyedFrame)
      }
    }

    if (isSpeaking) {
      video.currentTime = 0
      void video
        .play()
        .then(() => {
          if (active) {
            setVideoReady(true)
            rafId = requestAnimationFrame(renderKeyedFrame)
          }
        })
        .catch(() => {
          setVideoReady(false)
        })
    } else {
      video.pause()
      video.currentTime = 0
    }

    return () => {
      active = false
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [isSpeaking])

  const dimensionClass =
    size === 'lg'
      ? 'h-72 w-72 sm:h-80 sm:w-80'
      : size === 'md'
        ? 'h-48 w-48'
        : 'h-20 w-20'

  const effectiveRms = isListening
    ? Math.max(0.14, Math.min(1, rmsLevel))
    : isSpeaking
      ? 0.35 + mouthOpenness * 0.65
      : isThinking
        ? 0.45
        : 0.06

  const showVideoLayer = isSpeaking && videoReady

  return (
    <div
      className={cn(
        'relative flex items-center justify-center select-none',
        dimensionClass,
        className,
      )}
    >
      {/* Hidden source video element decoded into transparent chroma-keyed canvas */}
      <video
        ref={videoRef}
        src="/diva/diva_voice_motion.mp4"
        muted
        loop
        playsInline
        preload="auto"
        className="pointer-events-none absolute h-1 w-1 opacity-0"
      />

      {/* Ambient halo behind DIVA matching voice state */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-6 rounded-full blur-2xl transition-all duration-300',
          isListening && 'bg-cyan-400/25 scale-105',
          isThinking && 'bg-fuchsia-500/25 scale-105',
          isSpeaking && 'bg-emerald-400/20 scale-105',
          voiceState === 'idle' && 'bg-purple-500/18',
          voiceState === 'error' && 'bg-rose-500/20',
        )}
      />

      {/* Levitating robot stage */}
      <div className="dw-diva-float relative h-full w-full">
        {/* Transparent speaking gesture video canvas */}
        <canvas
          ref={canvasRef}
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-300',
            showVideoLayer ? 'opacity-100' : 'opacity-0',
          )}
        />

        {/* High-res DIVA robot cutout for idle / listening / thinking */}
        <div
          className={cn(
            'relative h-full w-full transition-opacity duration-300',
            showVideoLayer ? 'opacity-0' : 'opacity-100',
          )}
        >
          <img
            src="/diva/diva_robot_cutout.png"
            alt="DIVA Voice Assistant Robot"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-[0_14px_28px_rgba(124,58,237,0.38)]"
          />

          {/* Natural eye blink overlay synced to visor coordinates */}
          {isBlinking && (
            <div className="pointer-events-none absolute inset-0">
              <div
                className="absolute h-[5%] w-[8%] rounded-full bg-[#0A111D]/90 border-t-2 border-cyan-300"
                style={{ left: '35%', top: '23%' }}
              />
              <div
                className="absolute h-[5%] w-[8%] rounded-full bg-[#0A111D]/90 border-t-2 border-cyan-300"
                style={{ left: '57%', top: '23%' }}
              />
            </div>
          )}

          {/* Subtle glowing speech visor bar when speaking in fallback mode */}
          {isSpeaking && !videoReady && (
            <div
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]"
              style={{
                top: '32%',
                width: `${10 + mouthOpenness * 5}%`,
                height: `${2 + mouthOpenness * 3}%`,
              }}
            />
          )}
        </div>

        {/* Interactive DW Chest Voice Orb */}
        {interactive && (
          <button
            type="button"
            onClick={onOrbTap}
            aria-label={
              isListening
                ? 'Stop listening'
                : isSpeaking
                  ? 'Interrupt DIVA and speak'
                  : 'Tap DW logo to speak'
            }
            className="group absolute left-1/2 top-[61.5%] -translate-x-1/2 -translate-y-1/2 flex h-[28%] w-[28%] cursor-pointer items-center justify-center rounded-full focus:outline-none"
          >
            {/* Outer expanding ripple wave when listening / thinking */}
            {(isListening || isThinking) && (
              <span
                className={cn(
                  'pointer-events-none absolute inset-0 rounded-full border-2 animate-ping',
                  isThinking ? 'border-pink-400/70' : 'border-cyan-300/75',
                )}
              />
            )}

            {/* Rotating plasma energy ring */}
            <span
              className={cn(
                'pointer-events-none absolute inset-0 rounded-full transition-transform duration-150',
                isListening || isThinking ? 'opacity-100' : 'opacity-55 group-hover:opacity-90',
              )}
              style={{
                transform: `scale(${1 + effectiveRms * 0.24})`,
                background: isThinking
                  ? 'radial-gradient(circle, rgba(244,114,182,0.52) 0%, rgba(139,92,246,0.28) 55%, transparent 74%)'
                  : isListening
                    ? 'radial-gradient(circle, rgba(34,211,238,0.55) 0%, rgba(168,85,247,0.32) 55%, transparent 74%)'
                    : 'radial-gradient(circle, rgba(168,85,247,0.34) 0%, rgba(34,211,238,0.18) 55%, transparent 74%)',
              }}
            />

            {/* Orbiting mini ring highlight */}
            <span
              className={cn(
                'pointer-events-none absolute inset-[12%] rounded-full border transition-colors',
                isListening
                  ? 'border-cyan-300/90 shadow-[0_0_16px_rgba(34,211,238,0.65)]'
                  : isThinking
                    ? 'border-pink-400/90 shadow-[0_0_16px_rgba(244,114,182,0.65)]'
                    : isSpeaking
                      ? 'border-emerald-300/80 shadow-[0_0_14px_rgba(52,211,153,0.55)]'
                      : 'border-purple-300/60 group-hover:border-cyan-300/80',
              )}
            />
          </button>
        )}
      </div>
    </div>
  )
}

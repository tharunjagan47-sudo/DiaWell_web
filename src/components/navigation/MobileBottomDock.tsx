import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isNavItemActive, MOBILE_DOCK_TABS } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

const DRAG_THRESHOLD_PX = 5

/**
 * Custom DIVA AI Robot vector icon matching Android's `res/drawable/ic_nav_ai.xml`.
 */
function DivaNavRobotIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.38,1.5L10.88,1.5L10.88,1.59L11.72,1.69L12.28,2.16L12.38,2.44L13.78,2.62L13.78,2.72L14.62,2.91L15.75,3.66L15.75,3.84L15.94,3.94L16.12,4.31L16.22,4.97L16.31,4.97L16.41,7.97L16.31,7.97L16.31,8.81L16.22,8.81L16.12,9.38L15.38,10.22L14.62,10.59L13.59,10.78L13.59,10.88L13.12,10.88L13.12,10.97L11.34,11.06L11.34,11.16L8.91,11.16L8.91,11.06L7.88,11.06L7.88,10.97L7.12,10.97L7.12,10.88L5.91,10.69L5.72,10.5L5.44,10.5L4.88,10.22L4.22,9.56L4.03,8.72L3.94,8.72L3.94,7.97L3.84,7.97L3.84,5.72L3.94,5.72L4.03,4.59L4.12,4.59L4.31,3.94L4.78,3.38L4.97,3.38L5.06,3.19L5.62,2.91L6.94,2.62L6.94,2.53L7.88,2.44L7.97,2.16L8.34,1.78L8.81,1.69L8.81,1.59L9.38,1.59ZM8.25,3.84L6.47,4.12L6.47,4.22L5.44,4.5L4.88,4.97L4.69,5.62L4.59,5.62L4.5,7.78L4.59,7.78L4.59,8.53L4.69,8.53L4.78,9.19L4.97,9.28L5.16,9.66L5.91,10.03L6.19,10.03L6.19,10.12L7.5,10.31L7.5,10.41L11.91,10.5L11.91,10.41L12.75,10.41L12.75,10.31L14.06,10.12L14.06,10.03L14.81,9.84L15.38,9.38L15.56,9.0L15.56,8.62L15.66,8.62L15.75,6.38L15.66,6.38L15.56,5.34L15.0,4.59L14.06,4.31L14.06,4.22L12.75,4.03L12.75,3.94L12.09,3.94L12.09,3.84ZM3.56,5.16L3.66,5.16L3.66,5.91L3.56,5.91L3.66,8.44L3.28,8.34L2.81,7.69L2.81,5.91L3.0,5.53ZM16.59,5.16L16.97,5.25L17.44,5.91L17.44,7.59L17.34,7.59L17.25,8.06L16.88,8.34L16.59,8.34L16.59,8.06L16.69,8.06ZM7.41,6.28L7.88,6.38L8.25,6.66L8.34,6.84L8.25,7.41L7.97,7.31L7.78,6.84L7.22,6.84L7.03,7.31L6.84,7.41L6.66,7.31L6.75,6.66ZM12.66,6.28L13.41,6.56L13.41,6.75L13.59,6.84L13.5,7.41L13.31,7.41L13.12,6.94L12.94,6.84L12.47,6.84L12.28,7.03L12.28,7.31L12.09,7.41L11.81,7.22L12.0,6.66ZM20.16,6.28L20.44,6.28L20.72,6.56L20.72,6.84L20.91,7.12L20.91,8.06L20.62,7.97L20.53,7.78L19.78,7.59L19.78,6.75ZM21.94,6.66L22.31,6.84L22.41,7.31L22.5,7.31L22.41,8.25L22.22,8.16L22.31,7.59L22.22,7.59L22.22,7.22ZM21.56,7.12L21.75,7.12L21.94,7.5L21.94,8.44L21.75,8.81L21.56,8.81L21.56,8.53L21.75,8.25ZM18.66,7.22L19.03,7.22L19.22,7.59L19.22,8.34L19.03,8.53L18.66,8.53L18.47,8.25L18.47,7.5ZM19.5,7.88L20.34,7.97L20.81,8.34L20.81,8.72L20.72,8.72L20.72,9.09L20.53,9.47L19.97,9.94L19.22,9.94L18.84,9.75L18.47,9.19L18.47,8.72L19.03,8.81L19.5,8.44ZM9.0,8.25L9.28,8.25L9.38,8.44L9.75,8.62L10.5,8.62L10.88,8.44L10.97,8.25L11.25,8.25L11.34,8.53L10.78,9.09L9.84,9.19L9.0,8.72L8.91,8.53ZM18.0,10.22L18.66,10.22L19.41,10.69L19.59,11.06L19.59,12.0L19.41,12.38L19.22,12.47L19.22,12.66L18.19,13.69L18.0,13.69L17.81,13.97L17.62,13.97L17.25,14.34L16.5,14.72L15.75,14.91L15.66,14.81L15.66,13.59L15.56,13.59L15.28,12.66L15.09,12.56L14.91,12.19L15.94,11.81L16.97,10.78L17.16,10.78L17.34,10.5L18.0,10.31ZM7.88,11.16L7.97,11.16L8.06,11.91L7.59,12.09L6.94,12.75L6.94,12.94L6.56,13.12L6.0,12.47L5.91,12.09L6.09,12.09L6.28,11.81L7.22,11.34L7.88,11.25ZM12.28,11.16L13.03,11.34L13.97,11.81L14.25,12.09L14.25,12.47L13.69,13.12L13.31,13.22L13.03,12.66L12.09,11.91L12.28,11.62ZM9.38,11.72L10.69,11.72L10.69,11.81L11.06,11.81L11.06,11.91L11.34,11.91L11.91,12.19L12.94,13.22L13.31,13.97L13.31,14.34L13.41,14.34L13.41,15.94L13.31,15.94L13.03,16.88L12.09,17.91L10.97,18.47L9.56,18.56L9.56,18.47L8.53,18.28L8.44,18.09L8.06,18.0L7.12,17.06L6.75,16.31L6.75,15.94L6.66,15.94L6.56,14.81L6.66,14.81L6.66,14.25L6.75,14.25L6.94,13.5L7.88,12.38L8.06,12.38L8.16,12.19L8.72,11.91L9.38,11.81ZM9.47,11.91L8.34,12.28L7.31,13.22L6.94,13.97L6.94,14.25L6.84,14.25L6.75,15.47L6.84,15.47L6.84,15.94L6.94,15.94L7.22,16.88L7.5,17.06L7.5,17.25L7.97,17.72L9.09,18.28L10.59,18.38L10.59,18.28L10.97,18.28L10.97,18.19L11.62,18.0L12.09,17.53L12.28,17.53L12.47,17.16L12.75,16.97L13.12,16.22L13.12,15.94L13.22,15.94L13.22,14.34L13.12,14.34L13.03,13.78L12.84,13.41L12.66,13.31L12.66,13.12L11.81,12.38L11.06,12.0L10.69,12.0L10.69,11.91ZM9.56,12.09L9.84,12.19L9.75,12.56L8.81,12.75L8.72,12.38L9.56,12.19ZM10.22,12.09L11.34,12.38L11.25,12.75L10.22,12.56ZM4.97,12.19L5.34,12.19L5.34,12.28L5.16,12.38L5.16,12.56L4.97,12.66L4.78,13.03L4.78,13.31L4.59,13.59L4.59,14.16L4.5,14.16L4.59,15.75L4.69,15.75L4.59,16.97L4.41,17.34L4.22,17.44L4.22,17.62L3.66,18.09L2.53,18.19L2.16,18.0L1.78,17.44L1.78,16.41L1.88,16.41L2.06,15.56L2.53,14.62L2.72,14.53L2.81,14.16L3.0,14.06L3.19,13.59L3.56,13.31L3.56,13.12L3.94,12.75L4.12,12.75L4.22,12.56ZM5.62,12.38L5.81,12.47L5.91,12.84L6.56,13.41L6.38,14.06L6.28,14.06L6.28,14.53L6.19,14.53L6.19,15.66L6.28,15.66L6.47,16.69L6.75,17.16L6.47,17.16L6.47,17.06L6.19,17.06L6.19,16.97L5.91,16.97L5.91,16.88L5.62,16.88L5.06,16.59L4.97,15.19L4.88,15.19L4.88,13.88L4.97,13.88L5.06,13.22ZM14.53,12.38L15.0,12.84L15.19,13.5L15.28,13.5L15.28,13.97L15.38,13.97L15.19,16.5L15.09,16.69L14.81,16.69L14.62,16.88L13.22,17.25L13.69,16.41L13.78,15.56L13.88,15.56L13.78,14.16L13.69,14.16L13.5,13.5L14.25,12.94ZM8.25,12.66L8.53,12.84L8.53,13.03L8.25,13.12L8.06,13.5L7.78,13.69L7.5,13.41ZM11.62,12.66L11.81,12.66L12.47,13.31L12.38,13.59L12.09,13.59L11.53,13.03ZM8.25,13.69L9.28,13.78L9.84,14.34L9.94,14.81L10.41,15.66L10.88,14.81L11.25,15.0L11.34,15.56L11.53,15.66L11.72,15.28L11.72,14.53L11.34,14.16L10.88,14.16L10.22,14.91L10.03,14.53L10.22,14.06L10.78,13.69L11.72,13.78L12.19,14.34L12.19,15.38L12.0,15.56L12.0,15.84L11.72,16.41L11.25,16.5L11.06,15.84L10.88,15.84L10.69,16.5L10.31,16.5L10.12,16.31L10.12,16.03L9.38,14.53L8.91,14.16L8.53,14.16L8.53,16.03L9.0,16.03L9.09,15.84L9.28,15.84L9.47,15.38L9.66,15.47L9.75,15.94L9.47,16.31L9.09,16.5L8.25,16.5L7.97,16.12L7.97,14.06ZM7.31,13.78L7.59,13.97L7.59,14.25L7.5,14.25L7.41,14.91L7.03,14.91L7.03,14.44L7.12,14.44L7.12,14.06ZM12.66,13.78L12.94,14.16L13.03,14.91L12.56,14.81L12.56,14.34L12.38,13.97ZM7.03,15.28L7.41,15.28L7.41,15.66L7.59,16.03L7.5,16.41L7.22,16.41L7.22,16.12L7.03,15.84ZM12.66,15.28L13.03,15.28L13.03,15.75L12.94,15.75L12.94,16.12L12.75,16.41L12.38,16.31ZM7.78,16.59L8.16,16.88L8.16,17.06L8.53,17.25L8.34,17.62L7.97,17.44L7.5,16.88ZM12.19,16.59L12.47,16.78L12.47,16.97L11.81,17.62L11.62,17.62L11.53,17.25ZM5.25,16.97L5.53,17.16L6.38,17.34L6.38,17.44L7.03,17.53L7.41,18.0L7.59,18.0L8.06,18.47L9.0,18.75L9.0,18.84L9.38,18.84L9.38,18.94L10.69,18.94L10.69,18.84L11.62,18.66L12.19,18.19L12.38,18.19L12.84,17.62L13.88,17.44L13.88,17.34L14.72,17.16L14.91,16.97L15.0,16.97L15.0,17.34L14.91,17.34L14.81,18.0L14.62,18.19L14.62,18.47L14.16,19.41L13.97,19.5L13.78,19.97L12.75,21.0L12.56,21.0L12.47,21.19L11.72,21.56L11.16,21.66L11.16,21.75L9.56,21.84L9.56,21.75L9.09,21.75L8.34,21.38L8.06,21.38L7.97,21.19L7.5,21.0L7.22,20.62L7.03,20.62L6.75,20.34L6.75,20.16L6.38,19.88L6.38,19.69L6.19,19.59L6.09,19.22L5.91,19.12L5.72,18.75L5.72,18.47L5.53,18.28L5.53,18.0L5.25,17.44ZM8.81,17.53L9.75,17.72L9.84,18.19L8.72,17.91ZM10.97,17.53L11.25,17.53L11.34,17.91L10.22,18.19L10.22,17.72L10.69,17.72ZM2.25,18.75L3.0,18.75L3.38,18.94L3.75,19.59L3.75,19.69L3.28,19.69L3.0,19.88L2.91,20.34L2.81,20.34L2.91,20.81L2.62,20.81L2.62,20.91L2.16,20.91L2.16,20.81L1.78,20.81L1.5,20.62L1.59,19.41L1.78,19.03ZM3.28,19.97L3.66,19.97L3.94,20.25L3.94,20.53L4.03,20.53L3.94,21.28L3.56,21.28L3.38,21.09L3.19,20.44L3.09,20.44ZM1.59,21.0L2.72,21.09L2.81,21.56L2.91,21.56L2.91,22.31L2.72,22.5L2.44,22.5L1.97,22.12L1.97,21.94L1.78,21.84Z"
      />
    </svg>
  )
}

function getTabAnimClass(tabId: string): string {
  switch (tabId) {
    case 'home':
      return 'dw-nav-anim-home'
    case 'diet':
      return 'dw-nav-anim-diet'
    case 'assistant':
      return 'dw-nav-anim-assistant'
    case 'meds':
      return 'dw-nav-anim-meds'
    case 'reports':
      return 'dw-nav-anim-reports'
    default:
      return ''
  }
}

function triggerHapticPulse(ms = 6): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms)
    }
  } catch {
    // Ignore unsupported vibration APIs
  }
}

function toRubberBandIdx(rawIdx: number, maxIndex: number): number {
  if (rawIdx < 0) {
    return -0.2 * (1 - 1 / (1 + Math.abs(rawIdx) * 2.5))
  }
  if (rawIdx > maxIndex) {
    return maxIndex + 0.2 * (1 - 1 / (1 + (rawIdx - maxIndex) * 2.5))
  }
  return rawIdx
}

/**
 * Concentric Liquid-Glass Mobile Bottom Navigation Dock matching Android `IosLiquidGlassBottomNav`:
 * - Unified track pointer/touch handler with pointer-events-none inner visuals so grabbing anywhere slides immediately
 * - 0ms synchronous capsule position paint while dragging + grab-offset preservation (zero sideways jump)
 * - Slow-place accuracy (stale swipe velocity ignored when pausing to place capsule on a tab) + brisk flick momentum
 * - Damped spring settle strictly onto integer tab indices + per-tab micro-animations + radial active glow
 */
export function MobileBottomDock() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // -1 when user is on a non-dock route (Settings, Glucose, Activity) so Home stays clickable & not falsely active
  const activeRouteIndex = useMemo(
    () => MOBILE_DOCK_TABS.findIndex((tab) => isNavItemActive(pathname, tab)),
    [pathname],
  )

  const trackRef = useRef<HTMLDivElement | null>(null)
  const bubbleRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  const [rowWidthPx, setRowWidthPx] = useState(0)
  const [pressedSlotIndex, setPressedSlotIndex] = useState<number | null>(null)
  const [isDraggingState, setIsDraggingState] = useState(false)
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false)

  const initialLensPos = activeRouteIndex >= 0 ? activeRouteIndex : 0
  const physicsRef = useRef({
    pos: initialLensPos,
    vel: 0,
    target: initialLensPos,
    pressScale: 1,
    pressScaleVel: 0,
    dragVelSlots: 0,
    isPressed: false,
    isDragging: false,
    lastFrameTs: 0,
    rafId: 0,
  })

  const gestureRef = useRef({
    active: false,
    pointerId: -1,
    downX: 0,
    lastX: 0,
    lastEffectiveCenterX: 0,
    lastTs: 0,
    velPxPerSec: 0,
    grabOffsetPx: 0,
    hasDragged: false,
    currentSlot: Math.max(0, activeRouteIndex),
  })

  const tabCount = MOBILE_DOCK_TABS.length
  const lastIndex = Math.max(1, tabCount - 1)
  const slotWidthPx = rowWidthPx > 0 ? rowWidthPx / tabCount : 0
  const bubbleWidthPx = slotWidthPx

  const stateRef = useRef({
    pathname,
    rowWidthPx,
    slotWidthPx,
    lastIndex,
    activeRouteIndex,
    navigate,
  })

  useEffect(() => {
    stateRef.current = {
      pathname,
      rowWidthPx,
      slotWidthPx,
      lastIndex,
      activeRouteIndex,
      navigate,
    }
  }, [pathname, rowWidthPx, slotWidthPx, lastIndex, activeRouteIndex, navigate])

  const paintFrame = useCallback(() => {
    const p = physicsRef.current
    const {
      slotWidthPx: slotW,
      lastIndex: maxIdx,
      rowWidthPx: width,
      activeRouteIndex: routeIdx,
    } = stateRef.current

    const showLens = routeIdx >= 0 || p.isPressed || p.isDragging

    if (bubbleRef.current && width > 0 && slotW > 0) {
      const clampedPos = Math.max(-0.22, Math.min(maxIdx + 0.22, p.pos))
      const overshoot = p.pos < 0 ? -p.pos : p.pos > maxIdx ? p.pos - maxIdx : 0
      const wallSquish = Math.min(0.11, overshoot * 0.45)

      const xPx = clampedPos * slotW
      const speed = p.isDragging
        ? Math.abs(p.dragVelSlots) * 0.022
        : Math.abs(p.vel) * 0.018 + Math.abs(p.target - p.pos) * 0.14
      const stretch = Math.min(0.18, Math.max(0, speed))
      const tiltDeg = p.isDragging
        ? Math.max(-2.4, Math.min(2.4, p.dragVelSlots * 0.18))
        : Math.max(-1.6, Math.min(1.6, (p.target - p.pos) * 1.1))

      const scaleX = p.pressScale + stretch - wallSquish
      const scaleY = p.pressScale - stretch * 0.36 + wallSquish * 0.55

      bubbleRef.current.style.transform = `translate3d(${xPx.toFixed(2)}px, 0, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}) rotate(${tiltDeg.toFixed(2)}deg)`
    }

    const clampedLens = Math.max(0, Math.min(maxIdx, p.pos))
    for (let i = 0; i < MOBILE_DOCK_TABS.length; i += 1) {
      const el = itemRefs.current[i]
      if (!el) continue
      const proximity = showLens ? Math.max(0, Math.min(1, 1 - Math.abs(i - clampedLens))) : 0
      const magScale = 1 + proximity * 0.11
      const liftY = -1.6 * proximity
      el.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${magScale.toFixed(4)})`
    }
  }, [])

  const ensureSpringLoop = useCallback(() => {
    const p = physicsRef.current
    if (p.rafId) return
    p.lastFrameTs = 0

    const tick = (now: number) => {
      const dt =
        p.lastFrameTs > 0 ? Math.min(0.032, Math.max(0.001, (now - p.lastFrameTs) / 1000)) : 0.016
      p.lastFrameTs = now

      const targetScale = p.isDragging ? 1.09 : p.isPressed ? 1.07 : 1.0
      const scaleForce = (targetScale - p.pressScale) * 560 - p.pressScaleVel * 28
      p.pressScaleVel += scaleForce * dt
      p.pressScale += p.pressScaleVel * dt

      if (p.isDragging) {
        // Capsule position is updated synchronously inside pointermove; keep velocity/stretch alive smoothly
        p.dragVelSlots *= 0.88
      } else {
        const integerTarget = Math.round(
          Math.max(0, Math.min(stateRef.current.lastIndex, p.target)),
        )
        p.target = integerTarget
        const stiffness = p.isPressed ? 780 : 460
        const damping = p.isPressed ? 36 : 27
        const force = (integerTarget - p.pos) * stiffness - p.vel * damping
        p.vel += force * dt
        p.pos += p.vel * dt
      }

      paintFrame()

      const settledPos =
        !p.isPressed &&
        !p.isDragging &&
        Math.abs(p.target - p.pos) < 0.0018 &&
        Math.abs(p.vel) < 0.003
      const settledScale =
        !p.isPressed &&
        !p.isDragging &&
        Math.abs(targetScale - p.pressScale) < 0.0018 &&
        Math.abs(p.pressScaleVel) < 0.003

      if (settledPos && settledScale) {
        p.pos = Math.round(Math.max(0, Math.min(stateRef.current.lastIndex, p.target)))
        p.target = p.pos
        p.vel = 0
        p.pressScale = targetScale
        p.pressScaleVel = 0
        p.lastFrameTs = 0
        p.rafId = 0
        paintFrame()
        return
      }

      p.rafId = requestAnimationFrame(tick)
    }

    p.rafId = requestAnimationFrame(tick)
  }, [paintFrame])

  // Measure dock track accurately across portrait / small mobile viewports
  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const updateWidth = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0) {
        setRowWidthPx(rect.width)
      }
    }
    updateWidth()

    const observer = new ResizeObserver(() => updateWidth())
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Paint synchronously on mount / resize so there is zero frame-1 jump at x = 0
  useLayoutEffect(() => {
    if (rowWidthPx <= 0) return
    const p = physicsRef.current
    if (!p.isPressed && !p.isDragging && activeRouteIndex >= 0 && !p.rafId) {
      p.pos = activeRouteIndex
      p.target = activeRouteIndex
    }
    paintFrame()
  }, [rowWidthPx, activeRouteIndex, paintFrame])

  // Animate smoothly when route changes externally (e.g., dashboard card click or browser Back)
  useEffect(() => {
    const p = physicsRef.current
    if (!p.isPressed && !p.isDragging && activeRouteIndex >= 0) {
      p.target = activeRouteIndex
      ensureSpringLoop()
    }
  }, [activeRouteIndex, ensureSpringLoop])

  // Auto-hide dock while soft keyboard is raised on mobile chat / forms
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return
    const vv = window.visualViewport
    const checkViewport = () => {
      const keyboardHeight = window.innerHeight - vv.height
      setIsKeyboardOpen(keyboardHeight > 140)
    }
    vv.addEventListener('resize', checkViewport)
    return () => vv.removeEventListener('resize', checkViewport)
  }, [])

  useEffect(() => {
    const physics = physicsRef.current
    return () => {
      if (physics.rafId) {
        cancelAnimationFrame(physics.rafId)
      }
    }
  }, [])

  const selectTabIndex = useCallback(
    (index: number, shouldNavigate = true) => {
      const clampedIdx = Math.max(0, Math.min(MOBILE_DOCK_TABS.length - 1, Math.round(index)))
      const p = physicsRef.current
      p.isDragging = false
      p.isPressed = false
      p.dragVelSlots = 0
      p.target = clampedIdx
      setIsDraggingState(false)
      setPressedSlotIndex(null)
      ensureSpringLoop()

      if (!shouldNavigate) return

      const targetTab = MOBILE_DOCK_TABS[clampedIdx]
      if (!targetTab) return

      if (stateRef.current.pathname !== targetTab.to) {
        triggerHapticPulse(6)
        stateRef.current.navigate(targetTab.to)
      } else if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [ensureSpringLoop],
  )

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const width = rect.width
    if (width <= 0) return

    const count = MOBILE_DOCK_TABS.length
    const slotW = width / count
    const relX = Math.max(0, Math.min(width - 1, event.clientX - rect.left))
    const tappedIdx = Math.max(0, Math.min(count - 1, Math.floor(relX / slotW)))

    const activeIdx = stateRef.current.activeRouteIndex
    const p = physicsRef.current
    // Reveal bubble immediately right under the touched slot when returning from a non-dock route
    if (activeIdx < 0) {
      p.pos = tappedIdx
    }

    // Preserve where user grabbed the currently active capsule so initial drag moves 1:1 with zero jump
    const grabbingActiveCapsule = activeIdx >= 0 && tappedIdx === activeIdx
    const capsuleCenterX = (activeIdx + 0.5) * slotW
    const grabOffsetPx = grabbingActiveCapsule ? relX - capsuleCenterX : 0

    gestureRef.current = {
      active: true,
      pointerId: event.pointerId,
      downX: relX,
      lastX: relX,
      lastEffectiveCenterX: grabbingActiveCapsule ? capsuleCenterX : (tappedIdx + 0.5) * slotW,
      lastTs: performance.now(),
      velPxPerSec: 0,
      grabOffsetPx,
      hasDragged: false,
      currentSlot: tappedIdx,
    }

    p.isPressed = true
    p.isDragging = false
    p.dragVelSlots = 0
    p.target = tappedIdx
    setIsDraggingState(false)
    setPressedSlotIndex(tappedIdx)
    ensureSpringLoop()
  }

  // Unified global pointer lifecycle
  useEffect(() => {
    const computeEffectiveCenterX = (
      currentX: number,
      downX: number,
      grabOffsetPx: number,
      slotW: number,
    ) => {
      const dragDist = Math.abs(currentX - downX)
      const offsetWeight = Math.max(0, 1 - dragDist / (slotW * 0.9))
      return currentX - grabOffsetPx * offsetWeight
    }

    const onPointerMove = (event: PointerEvent) => {
      const g = gestureRef.current
      if (!g.active || event.pointerId !== g.pointerId) return
      const track = trackRef.current
      if (!track) return

      const rect = track.getBoundingClientRect()
      const width = rect.width
      if (width <= 0) return

      const count = MOBILE_DOCK_TABS.length
      const maxIdx = Math.max(1, count - 1)
      const slotW = width / count
      const currentX = event.clientX - rect.left
      const now = performance.now()
      const dt = Math.max(0.004, (now - g.lastTs) / 1000)
      const instantVelPx = (currentX - g.lastX) / dt
      g.velPxPerSec = g.velPxPerSec * 0.45 + instantVelPx * 0.55
      g.lastX = currentX
      g.lastTs = now

      if (!g.hasDragged && Math.abs(currentX - g.downX) > DRAG_THRESHOLD_PX) {
        g.hasDragged = true
        physicsRef.current.isDragging = true
        setIsDraggingState(true)
      }

      if (g.hasDragged) {
        const effectiveCenterX = computeEffectiveCenterX(
          currentX,
          g.downX,
          g.grabOffsetPx,
          slotW,
        )
        g.lastEffectiveCenterX = effectiveCenterX

        const rawIdx = effectiveCenterX / slotW - 0.5
        const continuousIdx = toRubberBandIdx(rawIdx, maxIdx)

        const velSlots = Math.max(-14, Math.min(14, g.velPxPerSec / slotW))
        const p = physicsRef.current
        p.dragVelSlots = p.dragVelSlots * 0.5 + velSlots * 0.5
        // Synchronous 0ms 1:1 capsule movement under finger/cursor
        p.pos = continuousIdx
        p.target = continuousIdx
        paintFrame()
        ensureSpringLoop()

        // Highlight the exact tab index under the capsule center so visual placement matches release 100%
        const centeredSlot = Math.max(0, Math.min(count - 1, Math.round(rawIdx)))
        if (centeredSlot !== g.currentSlot) {
          g.currentSlot = centeredSlot
          setPressedSlotIndex(centeredSlot)
          triggerHapticPulse(5)
        }
      }
    }

    const finalize = (clientX: number | null, cancelled: boolean) => {
      const g = gestureRef.current
      if (!g.active) return
      const wasDrag = g.hasDragged
      g.active = false

      // If pointer was aborted before dragging (e.g. OS back gesture / palm rejection), restore active tab without navigating
      if (cancelled && !wasDrag) {
        const fallbackIdx =
          stateRef.current.activeRouteIndex >= 0 ? stateRef.current.activeRouteIndex : 0
        selectTabIndex(fallbackIdx, false)
        return
      }

      const track = trackRef.current
      const rect = track?.getBoundingClientRect()
      const width = Math.max(1, rect?.width ?? stateRef.current.rowWidthPx)
      const count = MOBILE_DOCK_TABS.length
      const slotW = Math.max(1, width / count)
      const releaseX = clientX !== null && rect ? clientX - rect.left : g.lastX

      // Ignore stale velocity if user paused finger on an index to place the capsule accurately
      const idleSinceMoveMs = performance.now() - g.lastTs
      const activeVelPx = !cancelled && idleSinceMoveMs <= 50 ? g.velPxPerSec : 0
      const flickOffsetSlots =
        wasDrag && Math.abs(activeVelPx) > 220
          ? Math.max(-0.55, Math.min(0.55, (activeVelPx * 0.045) / slotW))
          : 0

      let snappedIdx: number
      if (wasDrag) {
        const effectiveCenterX = computeEffectiveCenterX(
          releaseX,
          g.downX,
          g.grabOffsetPx,
          slotW,
        )
        const rawCenter = effectiveCenterX / slotW - 0.5 + flickOffsetSlots
        snappedIdx = Math.max(0, Math.min(count - 1, Math.round(rawCenter)))
      } else {
        snappedIdx = Math.max(0, Math.min(count - 1, Math.floor(g.downX / slotW)))
      }

      const p = physicsRef.current
      if (wasDrag && Math.abs(activeVelPx) > 120) {
        p.vel = Math.max(-12, Math.min(12, activeVelPx / slotW))
      }

      selectTabIndex(snappedIdx, true)
    }

    const onPointerUp = (event: PointerEvent) => {
      const g = gestureRef.current
      if (!g.active || event.pointerId !== g.pointerId) return
      finalize(event.clientX, false)
    }

    const onPointerCancel = (event: PointerEvent) => {
      const g = gestureRef.current
      if (!g.active || event.pointerId !== g.pointerId) return
      finalize(Number.isFinite(event.clientX) && event.clientX !== 0 ? event.clientX : null, true)
    }

    const onBlur = () => {
      if (gestureRef.current.active) {
        finalize(null, true)
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    window.addEventListener('blur', onBlur)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      window.removeEventListener('blur', onBlur)
    }
  }, [ensureSpringLoop, paintFrame, selectTabIndex])

  // Prevent iOS Safari / Android Chrome page scroll from hijacking horizontal dock drags
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const onTouchMove = (event: TouchEvent) => {
      if (gestureRef.current.active && event.cancelable) {
        event.preventDefault()
      }
    }
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => el.removeEventListener('touchmove', onTouchMove)
  }, [])

  const isPressedState = pressedSlotIndex !== null
  const displayActiveIndex = pressedSlotIndex ?? activeRouteIndex
  const hasVisibleBubble = rowWidthPx > 0 && (activeRouteIndex >= 0 || isPressedState)

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 px-4 pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] md:hidden transition-all duration-200',
        isKeyboardOpen ? 'translate-y-24 opacity-0 pointer-events-none' : 'pointer-events-none',
      )}
    >
      {/* 1. Outer Frosted Liquid-Glass Capsule Dock matching Android IosLiquidGlassBottomNav */}
      <div
        className={cn(
          'pointer-events-auto relative mx-auto h-16 w-full max-w-[460px] rounded-full p-1',
          'backdrop-blur-2xl backdrop-saturate-150 transition-shadow duration-200',
          'border border-slate-300/75 dark:border-white/25',
          'bg-gradient-to-b from-white/80 via-[#F1EEF9]/72 to-white/85',
          'dark:from-[#231D3A]/82 dark:via-[#141124]/90 dark:to-[#1B1530]/86',
          'shadow-[0_14px_34px_rgba(30,27,75,0.18)] dark:shadow-[0_18px_38px_rgba(0,0,0,0.72),0_0_0_1px_rgba(168,85,247,0.28)]',
        )}
      >
        {/* Top specular glass meniscus highlight across outer capsule rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0.5 h-3.5 rounded-full bg-gradient-to-b from-white/55 to-transparent dark:from-white/16"
        />

        {/* 2. Unified Interactive Drag & Click Track (4px concentric inset = 56px inner pill) */}
        <div
          ref={trackRef}
          role="tablist"
          aria-label="Mobile Navigation Tabs"
          onPointerDown={handlePointerDown}
          style={{
            touchAction: 'none',
            overscrollBehaviorX: 'contain',
            WebkitTouchCallout: 'none',
            WebkitUserSelect: 'none',
            userSelect: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
          className={cn(
            'relative flex h-full w-full items-center select-none touch-none',
            isDraggingState ? 'cursor-grabbing' : 'cursor-grab',
          )}
        >
          {/* 2A. Nested Draggable Stadium Liquid-Glass Selection Capsule */}
          {rowWidthPx > 0 && (
            <div
              ref={bubbleRef}
              aria-hidden="true"
              style={{ width: `${bubbleWidthPx}px` }}
              className={cn(
                'pointer-events-none absolute left-0 top-0 h-14 will-change-transform transition-opacity duration-150',
                hasVisibleBubble ? 'opacity-100' : 'opacity-0',
              )}
            >
              <div
                className={cn(
                  'relative h-full w-full rounded-full overflow-hidden',
                  'border border-violet-300/80 dark:border-purple-200/80',
                  'bg-gradient-to-b from-white via-[#EDE9FE] to-[#DDD6FE]',
                  'dark:from-[#C084FC]/45 dark:via-[#5B21B6]/82 dark:to-[#4C1D95]/88',
                  'shadow-[0_6px_18px_rgba(124,58,237,0.26),inset_0_1px_0_rgba(255,255,255,0.95)]',
                  'dark:shadow-[0_10px_28px_rgba(168,85,247,0.58),inset_0_1px_1px_rgba(255,255,255,0.42)]',
                )}
              >
                {/* Glossy curved inner liquid highlight */}
                <div className="mx-2 mt-0.5 h-3.5 rounded-full bg-gradient-to-b from-white/75 to-transparent dark:from-white/35" />
                {/* Subtle violet/orchid bottom floor bounce */}
                <div className="absolute inset-x-3 bottom-0.5 h-2.5 rounded-full bg-gradient-to-t from-violet-500/25 to-transparent dark:from-fuchsia-400/50" />
              </div>
            </div>
          )}

          {/* 2B. Equal-Weight Tab Visuals (pointer-events-none so dragging works seamlessly across tabs; keyboard focus still navigates) */}
          {MOBILE_DOCK_TABS.map((tab, index) => {
            const Icon = tab.icon
            const active = index === displayActiveIndex
            const displayText = tab.shortLabel ?? tab.label
            const isAiTab = tab.id === 'assistant'
            const animClass = active ? getTabAnimClass(tab.id) : ''

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  itemRefs.current[index] = el
                }}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => {
                  // Only respond to keyboard / assistive activation (detail === 0); pointer/touch taps are handled by trackRef
                  if (event.detail === 0) {
                    selectTabIndex(index, true)
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight') {
                    event.preventDefault()
                    const nextIdx = (index + 1) % MOBILE_DOCK_TABS.length
                    itemRefs.current[nextIdx]?.focus()
                    selectTabIndex(nextIdx, true)
                  } else if (event.key === 'ArrowLeft') {
                    event.preventDefault()
                    const prevIdx =
                      (index - 1 + MOBILE_DOCK_TABS.length) % MOBILE_DOCK_TABS.length
                    itemRefs.current[prevIdx]?.focus()
                    selectTabIndex(prevIdx, true)
                  }
                }}
                className={cn(
                  'pointer-events-none relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full will-change-transform transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]',
                  active
                    ? 'text-[#6D28D9] dark:text-white'
                    : 'text-[#111827]/85 dark:text-[#D1D5DB]/90',
                )}
              >
                <span className="relative flex items-center justify-center">
                  {/* Soft radial active halo behind active icon */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute h-8 w-8 rounded-full transition-all duration-200',
                      'bg-[radial-gradient(circle,rgba(147,51,234,0.22)_0%,transparent_70%)]',
                      'dark:bg-[radial-gradient(circle,rgba(192,132,252,0.38)_0%,transparent_70%)]',
                      active ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
                    )}
                  />
                  {isAiTab ? (
                    <DivaNavRobotIcon
                      key={active ? `${tab.id}-active` : `${tab.id}-idle`}
                      className={cn('relative h-[21px] w-[21px] shrink-0', animClass)}
                    />
                  ) : (
                    <Icon
                      key={active ? `${tab.id}-active` : `${tab.id}-idle`}
                      className={cn('relative h-[19px] w-[19px] shrink-0', animClass)}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span
                  className={cn(
                    'max-w-full truncate px-1 text-[10px] leading-none transition-all duration-150',
                    active
                      ? 'font-bold opacity-100 text-[#6D28D9] dark:text-[#F3E8FF]'
                      : 'font-semibold opacity-85',
                  )}
                >
                  {displayText}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

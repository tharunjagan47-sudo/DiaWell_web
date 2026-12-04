import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isNavItemActive, MOBILE_DOCK_TABS } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

const TOUCH_SLOP_PX = 6

/**
 * Concentric Liquid-Glass Mobile Bottom Navigation Dock.
 * Uses native non-passive touch events + window mouse tracking so the nested liquid pill
 * follows your finger pixel-for-pixel on iOS Safari, iOS PWA, Android Chrome, and desktop.
 */
export function MobileBottomDock() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const activeRouteIndex = useMemo(() => {
    const idx = MOBILE_DOCK_TABS.findIndex((tab) => isNavItemActive(pathname, tab))
    return idx >= 0 ? idx : 0
  }, [pathname])

  const trackRef = useRef<HTMLDivElement | null>(null)
  const bubbleRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  const [rowWidthPx, setRowWidthPx] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState(activeRouteIndex)
  const [isPressedState, setIsPressedState] = useState(false)

  const physicsRef = useRef({
    pos: activeRouteIndex,
    vel: 0,
    target: activeRouteIndex,
    pressScale: 1,
    pressScaleVel: 0,
    dragVelSlots: 0,
    isPressed: false,
    isDragging: false,
    lastFrameTs: 0,
    rafId: 0,
  })

  const gestureRef = useRef({
    mode: 'none' as 'none' | 'touch' | 'mouse',
    touchId: -1,
    downX: 0,
    lastX: 0,
    lastTs: 0,
    velPxPerSec: 0,
    hasDragged: false,
    currentSlot: activeRouteIndex,
  })

  const tabCount = MOBILE_DOCK_TABS.length
  const lastIndex = Math.max(1, tabCount - 1)
  const slotWidthPx = rowWidthPx > 0 ? rowWidthPx / tabCount : 0
  const bubbleWidthPx =
    slotWidthPx > 0 ? Math.min(96, Math.max(54, slotWidthPx + Math.min(10, slotWidthPx * 0.1))) : 68
  const maxBubbleTravelPx = Math.max(0, rowWidthPx - bubbleWidthPx)

  const stateRef = useRef({
    rowWidthPx,
    bubbleWidthPx,
    maxBubbleTravelPx,
    slotWidthPx,
    lastIndex,
    activeRouteIndex,
    navigate,
  })

  useEffect(() => {
    stateRef.current = {
      rowWidthPx,
      bubbleWidthPx,
      maxBubbleTravelPx,
      slotWidthPx,
      lastIndex,
      activeRouteIndex,
      navigate,
    }
  }, [
    rowWidthPx,
    bubbleWidthPx,
    maxBubbleTravelPx,
    slotWidthPx,
    lastIndex,
    activeRouteIndex,
    navigate,
  ])

  // Paint GPU-accelerated transforms for the nested liquid bubble and tab magnification
  const paintFrame = useCallback(() => {
    const p = physicsRef.current
    const { maxBubbleTravelPx: maxTravel, lastIndex: maxIdx, rowWidthPx: width } =
      stateRef.current

    if (bubbleRef.current && width > 0) {
      const clampedPos = Math.max(0, Math.min(maxIdx, p.pos))
      const overshoot = p.pos < 0 ? -p.pos : p.pos > maxIdx ? p.pos - maxIdx : 0
      const wallSquish = Math.min(0.11, overshoot * 0.45)

      const xPx = (clampedPos / maxIdx) * maxTravel
      const speed = p.isDragging
        ? Math.abs(p.dragVelSlots) * 0.024
        : Math.abs(p.vel) * 0.018 + Math.abs(p.target - p.pos) * 0.12
      const stretch = Math.min(0.19, Math.max(0, speed))
      const tiltDeg = p.isDragging
        ? Math.max(-2.4, Math.min(2.4, p.dragVelSlots * 0.2))
        : Math.max(-1.6, Math.min(1.6, (p.target - p.pos) * 1.15))

      const scaleX = p.pressScale + stretch - wallSquish
      const scaleY = p.pressScale - stretch * 0.34 + wallSquish * 0.55

      bubbleRef.current.style.transform = `translate3d(${xPx.toFixed(2)}px, 0, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}) rotate(${tiltDeg.toFixed(2)}deg)`
    }

    const clampedLens = Math.max(0, Math.min(maxIdx, p.pos))
    for (let i = 0; i < MOBILE_DOCK_TABS.length; i += 1) {
      const el = itemRefs.current[i]
      if (!el) continue
      const proximity = Math.max(0, Math.min(1, 1 - Math.abs(i - clampedLens)))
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

      // Buoyant scale spring
      const targetScale = p.isPressed ? 1.08 : 1.0
      const scaleForce = (targetScale - p.pressScale) * 520 - p.pressScaleVel * 28
      p.pressScaleVel += scaleForce * dt
      p.pressScale += p.pressScaleVel * dt

      // When actively finger-dragging, lock directly onto target; otherwise spring smoothly
      if (!p.isDragging) {
        const stiffness = p.isPressed ? 760 : 420
        const damping = p.isPressed ? 36 : 26
        const force = (p.target - p.pos) * stiffness - p.vel * damping
        p.vel += force * dt
        p.pos += p.vel * dt
      } else {
        p.dragVelSlots *= 0.85
      }

      paintFrame()

      const settledPos =
        !p.isPressed &&
        !p.isDragging &&
        Math.abs(p.target - p.pos) < 0.0012 &&
        Math.abs(p.vel) < 0.002
      const settledScale =
        !p.isDragging &&
        Math.abs(targetScale - p.pressScale) < 0.0012 &&
        Math.abs(p.pressScaleVel) < 0.002

      if (settledPos && settledScale) {
        p.pos = p.target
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

  // Measure dock track cleanly across viewport resizes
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

  // Sync bubble when route changes externally
  useEffect(() => {
    const p = physicsRef.current
    if (!p.isPressed && !p.isDragging) {
      p.target = activeRouteIndex
      setHoveredIndex(activeRouteIndex)
      ensureSpringLoop()
    }
  }, [activeRouteIndex, rowWidthPx, ensureSpringLoop])

  useEffect(() => {
    const physics = physicsRef.current
    return () => {
      if (physics.rafId) {
        cancelAnimationFrame(physics.rafId)
      }
    }
  }, [])

  // Shared start / move / end handlers used by both non-passive TouchEvents and MouseEvents
  const beginDrag = useCallback(
    (clientX: number, mode: 'touch' | 'mouse', touchId = -1) => {
      const track = trackRef.current
      if (!track) return
      const rect = track.getBoundingClientRect()
      const width = rect.width
      if (width <= 0) return
      const slotW = width / MOBILE_DOCK_TABS.length
      const relX = clientX - rect.left
      const tappedIdx = Math.max(0, Math.min(MOBILE_DOCK_TABS.length - 1, Math.floor(relX / slotW)))

      gestureRef.current = {
        mode,
        touchId,
        downX: relX,
        lastX: relX,
        lastTs: performance.now(),
        velPxPerSec: 0,
        hasDragged: false,
        currentSlot: tappedIdx,
      }

      const p = physicsRef.current
      p.isPressed = true
      p.isDragging = false
      p.target = tappedIdx
      setIsPressedState(true)
      setHoveredIndex(tappedIdx)
      ensureSpringLoop()
    },
    [ensureSpringLoop],
  )

  const moveDrag = useCallback(
    (clientX: number) => {
      const track = trackRef.current
      if (!track) return
      const rect = track.getBoundingClientRect()
      const width = rect.width
      if (width <= 0) return

      const count = MOBILE_DOCK_TABS.length
      const slotW = width / count
      const g = gestureRef.current
      const currentX = clientX - rect.left
      const now = performance.now()
      const dt = Math.max(0.004, (now - g.lastTs) / 1000)
      const instantVelPx = (currentX - g.lastX) / dt
      g.velPxPerSec = g.velPxPerSec * 0.45 + instantVelPx * 0.55
      g.lastX = currentX
      g.lastTs = now

      if (!g.hasDragged && Math.abs(currentX - g.downX) > TOUCH_SLOP_PX) {
        g.hasDragged = true
        physicsRef.current.isDragging = true
      }

      if (g.hasDragged) {
        const rawIdx = currentX / slotW - 0.5
        const continuousIdx =
          rawIdx < 0
            ? -0.22 * (1 - 1 / (1 + Math.abs(rawIdx) * 2.4))
            : rawIdx > count - 1
              ? count - 1 + 0.22 * (1 - 1 / (1 + (rawIdx - (count - 1)) * 2.4))
              : rawIdx

        const velSlots = Math.max(-14, Math.min(14, g.velPxPerSec / slotW))
        const p = physicsRef.current
        p.dragVelSlots = p.dragVelSlots * 0.5 + velSlots * 0.5
        // Direct finger-locked position so bubble moves 1:1 with user's finger
        p.pos = continuousIdx
        p.target = continuousIdx
        paintFrame()
        ensureSpringLoop()

        const newIdx = Math.max(0, Math.min(count - 1, Math.floor(currentX / slotW)))
        if (newIdx !== g.currentSlot) {
          g.currentSlot = newIdx
          setHoveredIndex(newIdx)
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(5)
          }
        }
      }
    },
    [ensureSpringLoop, paintFrame],
  )

  const endDrag = useCallback(
    (cancelled: boolean, clientX?: number) => {
      const g = gestureRef.current
      if (g.mode === 'none') return
      g.mode = 'none'

      const track = trackRef.current
      const width = Math.max(1, track?.getBoundingClientRect().width ?? stateRef.current.rowWidthPx)
      const count = MOBILE_DOCK_TABS.length
      const slotW = Math.max(1, width / count)
      const finalX =
        typeof clientX === 'number' && track ? clientX - track.getBoundingClientRect().left : g.lastX

      const { activeRouteIndex: routeIdx, navigate: goTo } = stateRef.current
      const finalTab = cancelled
        ? routeIdx
        : g.hasDragged
          ? Math.max(
              0,
              Math.min(
                count - 1,
                Math.floor(
                  Math.max(0, Math.min(width - 1, finalX + g.velPxPerSec * 0.055)) / slotW,
                ),
              ),
            )
          : Math.max(0, Math.min(count - 1, Math.floor(g.downX / slotW)))

      const p = physicsRef.current
      p.isDragging = false
      p.isPressed = false
      p.dragVelSlots = 0
      p.target = finalTab
      if (g.hasDragged && !cancelled) {
        p.vel = Math.max(-12, Math.min(12, g.velPxPerSec / slotW))
      }

      setIsPressedState(false)
      setHoveredIndex(finalTab)
      ensureSpringLoop()

      if (!cancelled) {
        const targetTab = MOBILE_DOCK_TABS[finalTab]
        if (targetTab && finalTab !== routeIdx) {
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(6)
          }
          goTo(targetTab.to)
        }
      }
    },
    [ensureSpringLoop],
  )

  // Attach native non-passive touch listeners so iOS Safari / Chrome never hijacks horizontal drags
  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 0) return
      const touch = event.touches[0]
      if (event.cancelable) event.preventDefault()
      beginDrag(touch.clientX, 'touch', touch.identifier)
    }

    const onTouchMove = (event: TouchEvent) => {
      const g = gestureRef.current
      if (g.mode !== 'touch') return
      const touch =
        Array.from(event.touches).find((t) => t.identifier === g.touchId) ?? event.touches[0]
      if (!touch) return
      if (event.cancelable) event.preventDefault()
      moveDrag(touch.clientX)
    }

    const onTouchEnd = (event: TouchEvent) => {
      const g = gestureRef.current
      if (g.mode !== 'touch') return
      const touch =
        Array.from(event.changedTouches).find((t) => t.identifier === g.touchId) ??
        event.changedTouches[0]
      endDrag(false, touch?.clientX)
    }

    const onTouchCancel = () => {
      if (gestureRef.current.mode === 'touch') {
        endDrag(true)
      }
    }

    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return
      beginDrag(event.clientX, 'mouse')
    }

    const onWindowMouseMove = (event: MouseEvent) => {
      if (gestureRef.current.mode !== 'mouse') return
      moveDrag(event.clientX)
    }

    const onWindowMouseUp = (event: MouseEvent) => {
      if (gestureRef.current.mode !== 'mouse') return
      endDrag(false, event.clientX)
    }

    el.addEventListener('touchstart', onTouchStart, { passive: false })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchCancel, { passive: true })
    el.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onWindowMouseMove)
    window.addEventListener('mouseup', onWindowMouseUp)

    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchCancel)
      el.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onWindowMouseMove)
      window.removeEventListener('mouseup', onWindowMouseUp)
    }
  }, [beginDrag, moveDrag, endDrag])

  const displayActiveIndex = isPressedState ? hoveredIndex : activeRouteIndex

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="fixed inset-x-0 bottom-0 z-30 px-3 sm:px-6 pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] md:hidden pointer-events-none"
    >
      {/* 1. Outer Frosted Liquid-Glass Capsule Dock */}
      <div
        className={cn(
          'pointer-events-auto relative mx-auto h-16 w-full max-w-[460px] rounded-full p-1',
          'backdrop-blur-2xl transition-shadow duration-200',
          'border border-white/80 dark:border-white/25',
          'bg-gradient-to-b from-white/86 via-[#F6F4FA]/78 to-white/86',
          'dark:from-[#231D3A]/82 dark:via-[#141124]/90 dark:to-[#1B1530]/84',
          'shadow-[0_14px_34px_rgba(30,27,75,0.16)] dark:shadow-[0_18px_38px_rgba(0,0,0,0.72),0_0_0_1px_rgba(168,85,247,0.24)]',
        )}
      >
        {/* Top specular glass sheen across outer capsule rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0.5 h-3.5 rounded-full bg-gradient-to-b from-white/50 to-transparent dark:from-white/16"
        />

        {/* 2. Interactive Drag & Tap Track */}
        <div
          ref={trackRef}
          style={{ touchAction: 'none', overscrollBehaviorX: 'contain' }}
          className="relative flex h-full w-full items-center select-none cursor-grab active:cursor-grabbing"
        >
          {/* 2A. Nested Stadium Liquid-Glass Selection Bubble */}
          {rowWidthPx > 0 && (
            <div
              ref={bubbleRef}
              aria-hidden="true"
              style={{ width: `${bubbleWidthPx}px` }}
              className={cn(
                'pointer-events-none absolute left-0 top-0 h-14 rounded-full overflow-hidden will-change-transform',
                'border border-white dark:border-purple-200/75',
                'bg-gradient-to-b from-white/95 via-[#EDE9FE]/88 to-[#DDD6FE]/90',
                'dark:from-[#C084FC]/45 dark:via-[#4C1D95]/85 dark:to-[#6D28D9]/75',
                'shadow-[0_6px_18px_rgba(109,40,217,0.22)] dark:shadow-[0_10px_28px_rgba(168,85,247,0.58)]',
              )}
            >
              {/* Glossy curved inner liquid highlight */}
              <div className="mx-2 mt-0.5 h-3.5 rounded-full bg-gradient-to-b from-white/70 to-transparent dark:from-white/40" />
              {/* Subtle violet/orchid bottom floor bounce */}
              <div className="absolute inset-x-3 bottom-0.5 h-2.5 rounded-full bg-gradient-to-t from-purple-500/25 to-transparent dark:from-fuchsia-400/45" />
            </div>
          )}

          {/* 2B. Equal-Weight Tab Items with Live Optical Lens Magnification */}
          {MOBILE_DOCK_TABS.map((tab, index) => {
            const Icon = tab.icon
            const active = index === displayActiveIndex

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  itemRefs.current[index] = el
                }}
                type="button"
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    navigate(tab.to)
                  }
                }}
                className={cn(
                  'pointer-events-none relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full will-change-transform transition-colors duration-150 focus:outline-none',
                  active
                    ? 'text-[#6D28D9] dark:text-white'
                    : 'text-[#111827]/78 dark:text-[#D1D5DB]/85',
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span
                  className={cn(
                    'max-w-full truncate px-1 text-[9.5px] sm:text-[10.5px] leading-none transition-opacity duration-150',
                    active
                      ? 'font-extrabold opacity-100 text-[#6D28D9] dark:text-[#F3E8FF]'
                      : 'font-semibold opacity-85',
                  )}
                >
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isNavItemActive, MOBILE_DOCK_TABS } from '@/routes/routeCatalog'
import { cn } from '@/utilities/cn'

const DRAG_THRESHOLD_PX = 6

/**
 * Concentric Liquid-Glass Mobile Bottom Navigation Dock.
 * Unified window-level PointerEvent tracking handles mouse, touch, stylus, and mobile Chrome/Safari:
 * - Clicking/tapping any tab glides the capsule smoothly to that index and navigates.
 * - Dragging slides the capsule smoothly with your finger and always snaps cleanly onto a valid integer index.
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
    active: false,
    pointerId: -1,
    downX: 0,
    lastX: 0,
    lastTs: 0,
    velPxPerSec: 0,
    hasDragged: false,
    currentSlot: activeRouteIndex,
    suppressNextClick: false,
  })

  const tabCount = MOBILE_DOCK_TABS.length
  const lastIndex = Math.max(1, tabCount - 1)
  const slotWidthPx = rowWidthPx > 0 ? rowWidthPx / tabCount : 0
  const bubbleWidthPx = slotWidthPx

  const stateRef = useRef({
    rowWidthPx,
    slotWidthPx,
    lastIndex,
    activeRouteIndex,
    navigate,
  })

  useEffect(() => {
    stateRef.current = {
      rowWidthPx,
      slotWidthPx,
      lastIndex,
      activeRouteIndex,
      navigate,
    }
  }, [rowWidthPx, slotWidthPx, lastIndex, activeRouteIndex, navigate])

  const paintFrame = useCallback(() => {
    const p = physicsRef.current
    const { slotWidthPx: slotW, lastIndex: maxIdx, rowWidthPx: width } = stateRef.current

    if (bubbleRef.current && width > 0 && slotW > 0) {
      const clampedPos = Math.max(0, Math.min(maxIdx, p.pos))
      const overshoot = p.pos < 0 ? -p.pos : p.pos > maxIdx ? p.pos - maxIdx : 0
      const wallSquish = Math.min(0.11, overshoot * 0.45)

      const xPx = clampedPos * slotW
      const speed = p.isDragging
        ? Math.abs(p.dragVelSlots) * 0.024
        : Math.abs(p.vel) * 0.018 + Math.abs(p.target - p.pos) * 0.12
      const stretch = Math.min(0.18, Math.max(0, speed))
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

      const targetScale = p.isPressed ? 1.07 : 1.0
      const scaleForce = (targetScale - p.pressScale) * 520 - p.pressScaleVel * 28
      p.pressScaleVel += scaleForce * dt
      p.pressScale += p.pressScaleVel * dt

      if (p.isDragging) {
        // While finger is down and dragging, softly chase finger slot target so it stays silky without ever freezing
        const stiffness = 980
        const damping = 44
        const force = (p.target - p.pos) * stiffness - p.vel * damping
        p.vel += force * dt
        p.pos += p.vel * dt
        p.dragVelSlots *= 0.86
      } else {
        // When released or clicked, strictly enforce integer index target
        const integerTarget = Math.round(
          Math.max(0, Math.min(stateRef.current.lastIndex, p.target)),
        )
        p.target = integerTarget
        const stiffness = p.isPressed ? 760 : 440
        const damping = p.isPressed ? 36 : 28
        const force = (integerTarget - p.pos) * stiffness - p.vel * damping
        p.vel += force * dt
        p.pos += p.vel * dt
      }

      paintFrame()

      const settledPos =
        !p.isPressed &&
        !p.isDragging &&
        Math.abs(p.target - p.pos) < 0.002 &&
        Math.abs(p.vel) < 0.003
      const settledScale =
        !p.isDragging &&
        Math.abs(targetScale - p.pressScale) < 0.002 &&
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

  // Measure dock width accurately across mobile/tablet viewports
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

  // Sync capsule whenever active route updates externally or container resizes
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

  const selectTabIndex = useCallback(
    (index: number) => {
      const clampedIdx = Math.max(0, Math.min(MOBILE_DOCK_TABS.length - 1, Math.round(index)))
      const p = physicsRef.current
      p.isDragging = false
      p.isPressed = false
      p.dragVelSlots = 0
      p.target = clampedIdx
      setIsPressedState(false)
      setHoveredIndex(clampedIdx)
      ensureSpringLoop()

      const targetTab = MOBILE_DOCK_TABS[clampedIdx]
      if (targetTab && clampedIdx !== stateRef.current.activeRouteIndex) {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(6)
        }
        stateRef.current.navigate(targetTab.to)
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
    const relX = event.clientX - rect.left
    const tappedIdx = Math.max(0, Math.min(count - 1, Math.floor(relX / slotW)))

    gestureRef.current = {
      active: true,
      pointerId: event.pointerId,
      downX: relX,
      lastX: relX,
      lastTs: performance.now(),
      velPxPerSec: 0,
      hasDragged: false,
      currentSlot: tappedIdx,
      suppressNextClick: false,
    }

    const p = physicsRef.current
    p.isPressed = true
    p.isDragging = false
    p.target = tappedIdx
    setIsPressedState(true)
    setHoveredIndex(tappedIdx)
    ensureSpringLoop()
  }

  // Global window listeners prevent missed releases or mid-drag stalls
  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      const g = gestureRef.current
      if (!g.active || event.pointerId !== g.pointerId) return
      const track = trackRef.current
      if (!track) return

      const rect = track.getBoundingClientRect()
      const width = rect.width
      if (width <= 0) return

      const count = MOBILE_DOCK_TABS.length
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
        p.target = continuousIdx
        ensureSpringLoop()

        const newIdx = Math.max(0, Math.min(count - 1, Math.round(rawIdx)))
        if (newIdx !== g.currentSlot) {
          g.currentSlot = newIdx
          setHoveredIndex(newIdx)
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(5)
          }
        }
      }
    }

    const finalize = (clientX: number | null, cancelled: boolean) => {
      const g = gestureRef.current
      if (!g.active) return
      const wasDrag = g.hasDragged
      g.active = false

      if (wasDrag) {
        g.suppressNextClick = true
        window.setTimeout(() => {
          gestureRef.current.suppressNextClick = false
        }, 350)
      }

      const track = trackRef.current
      const rect = track?.getBoundingClientRect()
      const width = Math.max(1, rect?.width ?? stateRef.current.rowWidthPx)
      const count = MOBILE_DOCK_TABS.length
      const slotW = Math.max(1, width / count)
      const finalX = clientX !== null && rect ? clientX - rect.left : g.lastX

      // Always land strictly on a proper integer index (even if browser cancelled a mid-drag gesture)
      const rawCenter = wasDrag
        ? Math.max(0, Math.min(width - 1, finalX + (cancelled ? 0 : g.velPxPerSec * 0.045))) /
            slotW -
          0.5
        : g.downX / slotW - 0.5
      const snappedIdx = Math.max(0, Math.min(count - 1, Math.round(rawCenter)))

      const p = physicsRef.current
      if (wasDrag && !cancelled) {
        p.vel = Math.max(-10, Math.min(10, g.velPxPerSec / slotW))
      }

      selectTabIndex(snappedIdx)
    }

    const onPointerUp = (event: PointerEvent) => {
      const g = gestureRef.current
      if (!g.active || event.pointerId !== g.pointerId) return
      finalize(event.clientX, false)
    }

    const onPointerCancel = (event: PointerEvent) => {
      const g = gestureRef.current
      if (!g.active || event.pointerId !== g.pointerId) return
      finalize(event.clientX ? event.clientX : null, true)
    }

    const onBlur = () => {
      if (gestureRef.current.active) {
        finalize(null, true)
      }
    }

    const onTouchMoveLock = (event: TouchEvent) => {
      if (gestureRef.current.active && event.cancelable) {
        event.preventDefault()
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    window.addEventListener('touchmove', onTouchMoveLock, { passive: false })
    window.addEventListener('blur', onBlur)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      window.removeEventListener('touchmove', onTouchMoveLock)
      window.removeEventListener('blur', onBlur)
    }
  }, [ensureSpringLoop, selectTabIndex])

  const handleTabClick = (index: number) => {
    if (gestureRef.current.suppressNextClick) {
      gestureRef.current.suppressNextClick = false
      return
    }
    selectTabIndex(index)
  }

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

        {/* 2. Interactive Drag & Click Track */}
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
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

          {/* 2B. Equal-Weight Draggable & Clickable Tab Items */}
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
                onClick={() => handleTabClick(index)}
                style={{ touchAction: 'none' }}
                className={cn(
                  'relative z-10 flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full will-change-transform transition-colors duration-150 focus:outline-none',
                  active
                    ? 'text-[#6D28D9] dark:text-white'
                    : 'text-[#111827]/78 dark:text-[#D1D5DB]/85',
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0 pointer-events-none" aria-hidden="true" />
                <span
                  className={cn(
                    'pointer-events-none max-w-full truncate px-1 text-[9.5px] sm:text-[10.5px] leading-none transition-opacity duration-150',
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

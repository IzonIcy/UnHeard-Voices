import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { computeBackingStore, toCanvasSpace } from '../lib/canvasGeometry.js'
import { drawBackdrop, drawConstellationView, drawTimelineView } from '../lib/drawing.js'
import { downloadCanvasAsPng, exportFileName } from '../lib/exportImage.js'
import { clampTooltipPosition, isEmulatedFromTouch, resolveHoverIndex } from '../lib/interaction.js'

export function useCanvasInteraction({ viewMode, layout, visibleEvents, startYear, endYear, selectedEvent, onEventSelect }) {
  const [hoveredEventId, setHoveredEventId] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const [showTooltip, setShowTooltip] = useState(false)
  const [exportUnavailable, setExportUnavailable] = useState(false)
  const [viewport, setViewport] = useState({ width: 1280, height: 720 })
  // Bumped when the canvas box changes so the draw effect re-reads it.
  const [canvasRevision, setCanvasRevision] = useState(0)

  const canvasRef = useRef(null)
  const pointMapRef = useRef({})
  const touchStartEventIdRef = useRef(null)
  const touchStartPosRef = useRef(null)
  const rafIdRef = useRef(null)
  // Newest pointer position, so a throttled frame reads the latest coords
  // rather than whichever event happened to arrive first.
  const pointerRef = useRef({ x: 0, y: 0 })
  // True when the last input was a touch, so the compatibility mouse events
  // a tap synthesises do not resurrect the hover highlight.
  const lastTouchAtRef = useRef(null)

  const selectedEventId = selectedEvent?.id ?? null

  // The backing store is derived from the laid-out box, so it has to be
  // recomputed whenever that box changes. ResizeObserver catches container
  // reflows (the category rail collapsing, a sidebar opening) that a window
  // resize listener would miss.
  useEffect(() => {
    const bump = () => setCanvasRevision((revision) => revision + 1)
    const canvas = canvasRef.current
    if (!canvas) return undefined

    // devicePixelRatio changes on page zoom and when a window moves between
    // displays, without the element box changing at all, so the box observer
    // below cannot see it. Without this the crispness fix silently un-applies.
    const dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
    dprQuery.addEventListener('change', bump)

    if (typeof ResizeObserver === 'undefined') {
      // Old environments still need to re-lay-out on window resize.
      window.addEventListener('resize', bump)
      return () => {
        dprQuery.removeEventListener('change', bump)
        window.removeEventListener('resize', bump)
      }
    }

    const observer = new ResizeObserver(bump)
    observer.observe(canvas)

    return () => {
      dprQuery.removeEventListener('change', bump)
      observer.disconnect()
    }
  }, [])

  // Redraw whenever the view inputs or the pointer highlight change. Runs as
  // a layout effect so a filter change never paints a frame of the previous
  // graph.
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // The backing store tracks the laid-out CSS box times the device pixel
    // ratio, so hairlines stay crisp on retina instead of being resampled.
    const { width, height, cssWidth, cssHeight, dpr } = computeBackingStore({
      cssWidth: canvas.clientWidth,
      cssHeight: canvas.clientHeight,
      dpr: window.devicePixelRatio
    })

    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height

    // Every draw function works in CSS pixels; the transform is what maps
    // them onto the denser backing store.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const points = {}
    ctx.clearRect(0, 0, cssWidth, cssHeight)
    drawBackdrop(ctx, cssWidth, cssHeight)

    const scene = { width: cssWidth, height: cssHeight, visibleEvents, layout, hoveredEventId, selectedEventId, points }
    if (viewMode === 'timeline') {
      drawTimelineView(ctx, { ...scene, startYear, endYear })
    } else {
      drawConstellationView(ctx, scene)
    }

    pointMapRef.current = points
  }, [canvasRevision, endYear, hoveredEventId, layout, selectedEventId, startYear, viewMode, visibleEvents])

  const findEventAtPoint = (x, y) => {
    let closest = null
    let bestDistance = Number.POSITIVE_INFINITY

    visibleEvents.forEach((event) => {
      const point = pointMapRef.current[event.id]
      if (!point) return

      const dx = x - point.x
      const dy = y - point.y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance <= point.hitRadius && distance < bestDistance) {
        bestDistance = distance
        closest = event
      }
    })

    return closest
  }

  const updateHoverFromPointer = (clientX, clientY) => {
    const canvas = canvasRef.current
    if (!canvas) {
      return null
    }

    const point = toCanvasSpace(canvas.getBoundingClientRect(), clientX, clientY)
    if (!point) return null

    const found = findEventAtPoint(point.x, point.y)
    setHoveredEventId(found?.id ?? null)
    setTooltipPos({ x: clientX, y: clientY })
    return found
  }

  const cancelPendingHoverFrame = () => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
  }

  const handleCanvasMouseMove = (event) => {
    if (isEmulatedFromTouch(lastTouchAtRef.current, Date.now())) return

    pointerRef.current.x = event.clientX
    pointerRef.current.y = event.clientY
    // Throttle to one frame, but keep only the newest coordinates: dropping
    // events entirely left the highlight up to a frame behind the cursor.
    if (rafIdRef.current) return
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null
      setShowTooltip(true)
      updateHoverFromPointer(pointerRef.current.x, pointerRef.current.y)
    })
  }

  const handleCanvasMouseLeave = () => {
    // Cancel first: a queued frame would otherwise re-arm the highlight after
    // the pointer is already gone.
    cancelPendingHoverFrame()
    setHoveredEventId(null)
    setShowTooltip(false)
  }

  const handleCanvasClick = (event) => {
    if (isEmulatedFromTouch(lastTouchAtRef.current, Date.now())) return

    const found = updateHoverFromPointer(event.clientX, event.clientY)
    if (found) {
      onEventSelect(found)
    }
  }

  const handleCanvasTouchStart = (event) => {
    lastTouchAtRef.current = Date.now()

    const touch = event.touches[0]
    if (!touch) return

    setShowTooltip(false)
    const found = updateHoverFromPointer(touch.clientX, touch.clientY)
    touchStartEventIdRef.current = found?.id ?? null
    touchStartPosRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleCanvasTouchMove = (event) => {
    const touch = event.touches[0]
    if (!touch) return

    // A finger that travels is a scroll, not a tap: forget the touch target
    // so lifting the finger doesn't open an unrelated event panel.
    const start = touchStartPosRef.current
    if (start && Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > 15) {
      touchStartEventIdRef.current = null
      return
    }
    updateHoverFromPointer(touch.clientX, touch.clientY)
  }

  const handleCanvasTouchEnd = () => {
    // No mouseleave follows a tap on a touch device, so the highlight has to
    // be cleared here or the tapped node keeps its glow ring.
    setHoveredEventId(null)
    setShowTooltip(false)
    cancelPendingHoverFrame()

    if (touchStartEventIdRef.current === null) {
      return
    }

    const touchedEvent = visibleEvents.find((event) => event.id === touchStartEventIdRef.current)
    touchStartEventIdRef.current = null
    if (touchedEvent) {
      onEventSelect(touchedEvent)
    }
  }

  const handleCanvasTouchCancel = () => {
    cancelPendingHoverFrame()
    // iOS Safari fires touchcancel when it reclaims the gesture for
    // scrolling, which would otherwise leave a stale tap target behind.
    touchStartEventIdRef.current = null
    touchStartPosRef.current = null
    setHoveredEventId(null)
    setShowTooltip(false)
  }

  const dismissSelection = useCallback(() => {
    setHoveredEventId(null)
    setShowTooltip(false)
    onEventSelect(null)
  }, [onEventSelect])

  // App passes a fresh onEventSelect every render, so keep the latest one in a
  // ref and let the listener below attach once per open instead of churning.
  const dismissRef = useRef(dismissSelection)
  useEffect(() => {
    dismissRef.current = dismissSelection
  }, [dismissSelection])

  // The detail panel declares aria-modal, so Escape has to dismiss it wherever
  // focus happens to be. It used to be bound to the canvas alone, which meant
  // clicking a related event (which re-renders the panel and drops focus to the
  // body) left the panel stuck open.
  useEffect(() => {
    if (!selectedEvent) return

    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      dismissRef.current()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selectedEvent])

  // A frame queued just before unmount would otherwise set state on a dead
  // tree.
  useEffect(() => cancelPendingHoverFrame, [])

  const handleCanvasKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      // Escape's real job is dismissing the detail overlay.
      dismissSelection()
      return
    }

    const currentIndex = visibleEvents.findIndex((item) => item.id === hoveredEventId)
    const targetIndex = resolveHoverIndex(event.key, currentIndex, visibleEvents.length)

    if (targetIndex === null) {
      return
    }

    event.preventDefault()
    setShowTooltip(false)
    setHoveredEventId(visibleEvents[targetIndex].id)

    if (event.key === 'Enter' || event.key === ' ') {
      onEventSelect(visibleEvents[targetIndex])
    }
  }

  const handleExport = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      setExportUnavailable(true)
      return
    }

    // Redraw without the hover ring before snapshotting. Otherwise the image
    // shows a glow on whichever node the pointer was over while the filename
    // claims it is the selected event. Two frames: one for React to commit the
    // cleared hover, one for the layout effect to repaint.
    setHoveredEventId(null)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setExportUnavailable(!downloadCanvasAsPng(canvas, exportFileName(selectedEventId)))
      })
    })
  }, [selectedEventId])

  // Update viewport state on resize so the tooltip clamp stays honest.
  useEffect(() => {
    const updateViewport = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      // Returning the same object lets React bail out instead of re-rendering
      // every insight card and list row on each resize tick.
      setViewport((previous) => (previous.width === width && previous.height === height ? previous : { width, height }))
    }
    updateViewport()
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  const hoveredEvent = useMemo(() => visibleEvents.find((event) => event.id === hoveredEventId) ?? null, [hoveredEventId, visibleEvents])

  const tooltip = useMemo(() => {
    if (!hoveredEvent || !showTooltip) return null

    const { left, top } = clampTooltipPosition({
      x: tooltipPos.x,
      y: tooltipPos.y,
      viewportWidth: viewport.width,
      viewportHeight: viewport.height
    })
    return { event: hoveredEvent, left, top }
  }, [hoveredEvent, showTooltip, tooltipPos, viewport])

  return {
    canvasRef,
    tooltip,
    exportUnavailable,
    handleExport,
    handleCanvasMouseMove,
    handleCanvasMouseLeave,
    handleCanvasClick,
    handleCanvasTouchStart,
    handleCanvasTouchMove,
    handleCanvasTouchEnd,
    handleCanvasTouchCancel,
    handleCanvasKeyDown
  }
}

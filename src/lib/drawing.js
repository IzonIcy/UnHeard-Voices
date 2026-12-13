import { CATEGORY_COLORS, CATEGORY_GLOWS } from '../data/categories.js'
import { HIT_RADIUS_PX } from './canvasGeometry.js'

const drawEventDot = (ctx, { x, y, category, highlighted }) => {
  const dotSize = highlighted ? 9 : 6
  const color = CATEGORY_COLORS[category]

  if (highlighted) {
    ctx.fillStyle = CATEGORY_GLOWS[category]
    ctx.beginPath()
    ctx.arc(x, y, dotSize + 7, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, dotSize, 0, Math.PI * 2)
  ctx.fill()

  if (highlighted) {
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

export const drawBackdrop = (ctx, width, height) => {
  const bg = ctx.createLinearGradient(0, 0, width, height)
  bg.addColorStop(0, '#090a0d')
  bg.addColorStop(0.52, '#101317')
  bg.addColorStop(1, '#06080b')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const accentOne = ctx.createRadialGradient(width * 0.16, height * 0.18, 10, width * 0.16, height * 0.18, width * 0.42)
  accentOne.addColorStop(0, 'rgba(54, 137, 255, 0.16)')
  accentOne.addColorStop(1, 'rgba(54, 137, 255, 0)')
  ctx.fillStyle = accentOne
  ctx.fillRect(0, 0, width, height)

  const accentTwo = ctx.createRadialGradient(width * 0.86, height * 0.06, 10, width * 0.86, height * 0.06, width * 0.36)
  accentTwo.addColorStop(0, 'rgba(0, 214, 164, 0.13)')
  accentTwo.addColorStop(1, 'rgba(0, 214, 164, 0)')
  ctx.fillStyle = accentTwo
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = 'rgba(222, 233, 244, 0.25)'
  ctx.lineWidth = 1.2

  ctx.beginPath()
  ctx.moveTo(0, height / 2)
  ctx.lineTo(width, height / 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(222, 233, 244, 0.12)'
  ctx.lineWidth = 1
  for (let x = 0; x <= width; x += 120) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }
}

export const drawTimelineView = (ctx, { width, height, startYear, endYear, visibleEvents, layout, hoveredEventId, selectedEventId, points }) => {
  const paddingX = 52
  const paddingY = 42
  const chartWidth = width - paddingX * 2
  const chartHeight = height - paddingY * 2
  const denominator = Math.max(endYear - startYear, 1)
  const centerY = paddingY + chartHeight / 2

  ctx.strokeStyle = 'rgba(224, 236, 248, 0.35)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(paddingX, centerY)
  ctx.lineTo(width - paddingX, centerY)
  ctx.stroke()

  visibleEvents.forEach((event) => {
    const slot = layout[event.id]
    if (!slot) return

    const progress = (event.date - startYear) / denominator
    const x = paddingX + progress * chartWidth
    const y = paddingY + slot.graphY * chartHeight
    points[event.id] = { x, y, hitRadius: HIT_RADIUS_PX }

    drawEventDot(ctx, {
      x,
      y,
      category: event.category,
      highlighted: hoveredEventId === event.id || selectedEventId === event.id
    })
  })
}

export const drawConstellationView = (ctx, { width, height, visibleEvents, layout, hoveredEventId, selectedEventId, points }) => {
  const centerX = width / 2
  const centerY = height / 2
  const maxRadius = Math.min(width, height) / 2 - 54

  ctx.strokeStyle = 'rgba(70, 57, 38, 0.18)'
  ctx.lineWidth = 1
  for (let ring = 1; ring <= 5; ring += 1) {
    const radius = (maxRadius / 5) * ring
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
    ctx.stroke()
  }

  visibleEvents.forEach((event) => {
    const slot = layout[event.id]
    if (!slot) return

    const radius = slot.ringRadius * maxRadius
    const x = centerX + Math.cos(slot.ringAngle) * radius
    const y = centerY + Math.sin(slot.ringAngle) * radius
    points[event.id] = { x, y, hitRadius: HIT_RADIUS_PX }

    drawEventDot(ctx, {
      x,
      y,
      category: event.category,
      highlighted: hoveredEventId === event.id || selectedEventId === event.id
    })
  })
}

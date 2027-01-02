import { useEffect, useRef } from 'react'

const stripWidth = 245
const stripHeight = 940
const shuttleSource = '/arte-mito/le-storie/tela/navetta.webp'
const edge = 0.65
const step = (edge - 0.18) / 4
const shuttleWidth = 152
const shuttleHeight = shuttleWidth * 177 / 560

const clamp = (value) => Math.min(1, Math.max(0, value))
const smooth = (value) => value * value * (3 - 2 * value)

function paintWeft(ctx, x0, y0, x1, y1, sag, opacity) {
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.bezierCurveTo(x0 + (x1 - x0) * 0.3, y0 + sag, x1 - (x1 - x0) * 0.23, y1 + sag, x1, y1)
  ctx.strokeStyle = '#281a1c'
  ctx.lineWidth = 4.7
  ctx.stroke()
  ctx.strokeStyle = '#c99f65'
  ctx.lineWidth = 2.8
  ctx.stroke()
  ctx.strokeStyle = '#ffe0a2'
  ctx.lineWidth = 0.9
  ctx.setLineDash([2.4, 1.7])
  ctx.stroke()
  ctx.restore()
}

function paintShuttle(ctx, image, x, y, direction, tilt) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.scale(direction, 1)
  ctx.shadowColor = '#1c100cb5'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 6

  if (image.complete && image.naturalWidth) {
    ctx.drawImage(image, -shuttleWidth / 2, -shuttleHeight / 2, shuttleWidth, shuttleHeight)
  } else {
    ctx.beginPath()
    ctx.moveTo(-shuttleWidth / 2, 0)
    ctx.quadraticCurveTo(0, -shuttleHeight * 0.75, shuttleWidth / 2, 0)
    ctx.quadraticCurveTo(0, shuttleHeight * 0.75, -shuttleWidth / 2, 0)
    ctx.fillStyle = '#9b6946'
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = '#362028'
    ctx.fillRect(-28, -5, 56, 10)
    ctx.fillStyle = '#dec196'
    ctx.fillRect(-16, -3, 32, 6)
  }
  ctx.restore()
}

function paintWarp(ctx, x, y, pass) {
  // The unanimated warp is already present in the loom artwork. Paint only the
  // foreground threads displaced by the shuttle opening the shed.
  for (let index = 0; index < 19; index += 1) {
    const threadX = 7 + index * 12.8
    const weight = 1 - clamp(Math.abs(threadX - x) / (shuttleWidth * 0.63))
    if (weight <= 0 || (index + pass) % 2 !== 0) continue
    const pull = 3.8 * weight * (pass % 2 === 0 ? 1 : -1)
    const fiber = ctx.createLinearGradient(0, y - 61, 0, y + 61)
    fiber.addColorStop(0, '#ecd0a300')
    fiber.addColorStop(0.39, '#eed3a5db')
    fiber.addColorStop(0.58, '#ad865ce8')
    fiber.addColorStop(1, '#d4ad7900')
    ctx.beginPath()
    ctx.moveTo(threadX, y - 61)
    ctx.bezierCurveTo(threadX, y - 26, threadX + pull, y - 19, threadX + pull, y + 3)
    ctx.bezierCurveTo(threadX + pull, y + 22, threadX, y + 38, threadX, y + 61)
    ctx.strokeStyle = fiber
    ctx.lineWidth = 2.1
    ctx.stroke()
  }
}

function paintBeat(ctx, y, part) {
  const life = Math.sin(Math.PI * part)
  if (life <= 0) return
  const shade = ctx.createLinearGradient(0, y - 18, 0, y + 17)
  shade.addColorStop(0, '#2b171600')
  shade.addColorStop(0.48, '#251716a8')
  shade.addColorStop(0.58, '#c8a47aaf')
  shade.addColorStop(1, '#e8c89a00')
  ctx.save()
  ctx.globalAlpha = life * 0.85
  ctx.fillStyle = shade
  ctx.fillRect(0, y - 18, stripWidth, 35)
  ctx.restore()
  paintWeft(ctx, 3, y + 2, stripWidth - 3, y + 2, 2 * (1 - part), life)
}

function paintPass(ctx, image, progress) {
  const pass = Math.min(3, Math.floor(progress * 4))
  const phase = progress * 4 - pass
  const direction = pass % 2 === 0 ? 1 : -1
  const anchor = direction === 1 ? 4 : stripWidth - 4
  const fromY = (edge - step * pass) * stripHeight
  const toY = fromY - step * stripHeight
  const travel = smooth(clamp(phase / 0.70))
  const beat = clamp((phase - 0.70) / 0.16)
  const x = stripWidth / 2 + direction * (travel - 0.5) * (stripWidth + shuttleWidth * 0.6)
  const y = toY + (1 - travel) * 18 - Math.sin(Math.PI * travel) * 9

  if (phase <= 0.86) {
    paintWeft(ctx, anchor, fromY, x - direction * shuttleWidth * 0.43, y + 2,
      Math.sin(Math.PI * travel) * 16 + 4, phase < 0.70 ? 0.95 : 0.95 * (1 - beat))
  }
  paintShuttle(ctx, image, x, y, direction, Math.sin(Math.PI * travel) * 0.08 * direction)
  paintWarp(ctx, x, y, pass)
  paintBeat(ctx, fromY + (toY - fromY) * beat, beat)
}

function paintUnwind(ctx, clock) {
  const rewind = clamp((clock - 0.55) / 0.37)
  const y = (edge - step * 2 * (1 - rewind)) * stripHeight
  const recoil = Math.sin(rewind * Math.PI * 8) * (1 - rewind) * 13
  const x = stripWidth * (0.03 + 0.74 * smooth(rewind)) + recoil
  const slack = 10 + Math.sin(rewind * Math.PI) * 48
  const opacity = 1 - clamp((clock - 0.86) / 0.12)

  paintWeft(ctx, 4, y, x, y + slack * 0.43, slack, opacity)
  paintWeft(ctx, x, y + slack * 0.43, x + 17, y + slack * 0.54, 4, opacity * 0.7)
  paintWeft(ctx, x, y + slack * 0.43, x + 11, y + slack * 0.26, 2, opacity * 0.55)
}

export default function WeftMotion({ success, duration }) {
  const canvas = useRef(null)

  useEffect(() => {
    if (!duration || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!ctx) return

    const shuttle = new Image()
    shuttle.src = shuttleSource
    const start = performance.now()
    const density = Math.min(window.devicePixelRatio || 1, 2)
    let request

    function fitCanvas() {
      const { width, height } = element.getBoundingClientRect()
      element.width = Math.max(1, Math.round(width * density))
      element.height = Math.max(1, Math.round(height * density))
    }

    function draw(now) {
      const progress = clamp((now - start) / duration)
      ctx.setTransform(element.width / stripWidth, 0, 0, element.height / stripHeight, 0, 0)
      ctx.clearRect(0, 0, stripWidth, stripHeight)
      if (progress === 1) return
      if (success || progress < 0.5) paintPass(ctx, shuttle, progress)
      else paintUnwind(ctx, progress)
      request = requestAnimationFrame(draw)
    }

    fitCanvas()
    const observer = new ResizeObserver(fitCanvas)
    observer.observe(element)
    request = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
      ctx.resetTransform()
      ctx.clearRect(0, 0, element.width, element.height)
    }
  }, [duration, success])

  return <canvas ref={canvas} aria-hidden="true"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
}

const artworkWidth = 960
const artworkHeight = 660
const spacing = 0.82
const incline = 0.49
const heading = 0.57
const cosHeading = Math.cos(heading)
const sinHeading = Math.sin(heading)
const cosIncline = Math.cos(incline)
const sinIncline = Math.sin(incline)

type Vector = [x: number, y: number, z: number]
type ScreenPoint = [x: number, y: number, perspective: number]
type Spin = { origin: Vector; azimuth: number; elevation: number; phase: number; ink: string; alpha: number }

function project([x, y, z]: Vector): ScreenPoint {
  const depth = x * sinHeading + z * cosHeading
  const distance = 12 / (12 - depth * cosIncline - y * sinIncline)
  return [
    artworkWidth / 2 + (x * cosHeading - z * sinHeading) * 101 * distance,
    292 - (y * cosIncline - depth * sinIncline) * 101 * distance,
    distance,
  ]
}

function trace(ctx: CanvasRenderingContext2D, points: Vector[], close = false) {
  ctx.beginPath()
  points.forEach((point, index) => {
    const [x, y] = project(point)
    if (index === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  if (close) ctx.closePath()
}

function drawLine(ctx: CanvasRenderingContext2D, from: Vector, to: Vector) {
  const [x1, y1] = project(from)
  const [x2, y2] = project(to)
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
}

function plateOutline(y: number, inset = 0): Vector[] {
  const side = 3.15 - inset
  const depth = 1.35 - inset
  const corner = 0.22
  return [
    [-side + corner, y, -depth], [side - corner, y, -depth],
    [side, y, -depth + corner], [side, y, depth - corner],
    [side - corner, y, depth], [-side + corner, y, depth],
    [-side, y, depth - corner], [-side, y, -depth + corner],
  ]
}

function drawPlateScene(ctx: CanvasRenderingContext2D) {
  const softLight = ctx.createRadialGradient(473, 335, 35, 473, 335, 360)
  softLight.addColorStop(0, 'rgba(198, 223, 229, .38)')
  softLight.addColorStop(1, 'rgba(217, 235, 237, 0)')
  ctx.fillStyle = softLight
  ctx.fillRect(0, 0, artworkWidth, artworkHeight)

  ctx.save()
  ctx.shadowColor = 'rgba(42, 77, 90, .26)'
  ctx.shadowBlur = 32
  ctx.shadowOffsetY = 17
  ctx.fillStyle = '#95aeb8'
  trace(ctx, plateOutline(-1.75), true)
  ctx.fill()
  ctx.restore()

  const top = plateOutline(-1.53)
  const bottom = plateOutline(-1.73)
  const visibleSides = [
    { edge: 2, ink: '#b6c9cf' },
    { edge: 3, ink: '#90acb8' },
    { edge: 4, ink: '#a8bec7' },
    { edge: 5, ink: '#b8cbd2' },
  ]
  for (const { edge, ink } of visibleSides) {
    const next = (edge + 1) % top.length
    trace(ctx, [top[edge], top[next], bottom[next], bottom[edge]], true)
    ctx.fillStyle = ink
    ctx.fill()
  }

  const ceramic = ctx.createLinearGradient(270, 300, 690, 595)
  ceramic.addColorStop(0, '#f4f9fa')
  ceramic.addColorStop(1, '#d9eaed')
  trace(ctx, top, true)
  ctx.fillStyle = ceramic
  ctx.fill()
  ctx.strokeStyle = '#b0c5cb'
  ctx.lineWidth = 1
  ctx.stroke()

  trace(ctx, plateOutline(-1.523, 0.13), true)
  ctx.strokeStyle = 'rgba(74, 118, 132, .22)'
  ctx.stroke()

  const surface = -1.513
  ctx.strokeStyle = 'rgba(60, 108, 124, .19)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  for (let x = -7; x <= 7; x++) drawLine(ctx, [x * spacing / 2, surface, -1.08], [x * spacing / 2, surface, 1.08])
  for (let z = -2; z <= 2; z++) drawLine(ctx, [-2.79, surface, z * spacing / 2], [2.79, surface, z * spacing / 2])
  ctx.stroke()

  ctx.strokeStyle = 'rgba(0, 102, 93, .31)'
  ctx.lineWidth = 1.05
  ctx.beginPath()
  drawLine(ctx, [-2.79, surface, 0], [2.79, surface, 0])
  drawLine(ctx, [0, surface, -1.08], [0, surface, 1.08])
  for (let index = -12; index <= 12; index++) {
    const x = index * 0.2
    const length = index % 4 === 0 ? 0.118 : 0.067
    drawLine(ctx, [x, surface, 1.09], [x, surface, 1.09 + length])
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(58, 108, 125, .33)'
  ctx.setLineDash([2, 4])
  for (const radius of [0.34, 0.64, 0.93]) {
    const points: Vector[] = Array.from({ length: 73 }, (_, index) => {
      const angle = index * Math.PI / 36
      return [Math.cos(angle) * radius, surface, Math.sin(angle) * radius]
    })
    trace(ctx, points)
    ctx.stroke()
  }
  ctx.setLineDash([])

  for (const direction of [-1, 1]) {
    for (const edge of [-1, 1]) {
      const [x, y, scale] = project([direction * 2.87, surface, edge * 1.11])
      ctx.beginPath()
      ctx.ellipse(x, y, 4.1 * scale, 2.6 * scale, 0.25, 0, Math.PI * 2)
      ctx.fillStyle = '#83a4b1'
      ctx.fill()
      ctx.strokeStyle = '#f3f9f9'
      ctx.stroke()
    }
  }

  ctx.strokeStyle = 'rgba(92, 131, 148, .22)'
  ctx.lineWidth = 0.92
  ctx.beginPath()
  for (let x = 0; x < 7; x++) {
    for (let y = 0; y < 4; y++) {
      for (let z = 0; z < 3; z++) {
        const origin = pointInLattice(x, y, z)
        if (x < 6) drawLine(ctx, origin, pointInLattice(x + 1, y, z))
        if (y < 3) drawLine(ctx, origin, pointInLattice(x, y + 1, z))
        if (z < 2) drawLine(ctx, origin, pointInLattice(x, y, z + 1))
      }
    }
  }
  ctx.stroke()
}

function pointInLattice(x: number, y: number, z: number): Vector {
  return [(x - 3) * spacing, (y - 1.22) * spacing, (z - 1) * spacing]
}

function buildSpins(): Spin[] {
  const spins: Spin[] = []
  for (let x = 0; x < 7; x++) {
    for (let y = 0; y < 4; y++) {
      for (let z = 0; z < 3; z++) {
        const origin = pointInLattice(x, y, z)
        const depth = (x - 3) * sinHeading + (z - 1) * cosHeading
        const phase = x * 1.27 + y * 2.05 + z * 2.33
        const amberDomain = x > 3 && x < 6 && y < 2 && z > 0
        const azimuth = amberDomain ? 0.55 + 0.19 * Math.sin(phase) : 1.12 * Math.cos(x * 0.51 - z * 0.88) + y * 0.53
        const elevation = amberDomain ? 0.94 : 0.62 + 0.82 * Math.sin(x * 0.83 + y * 0.77 - z * 1.82)
        spins.push({
          origin,
          azimuth,
          elevation,
          phase,
          ink: amberDomain ? '#a76222' : Math.sin(x + y - z * 0.62) > 0.14 ? '#00665d' : '#31546f',
          alpha: 0.56 + (depth + 2.45) * 0.068,
        })
      }
    }
  }

  return spins.sort((a, b) => project(a.origin)[2] - project(b.origin)[2])
}

const spins = buildSpins()

function drawSpins(ctx: CanvasRenderingContext2D, seconds: number) {
  ctx.lineCap = 'round'
  for (const { origin, azimuth, elevation, phase, ink, alpha } of spins) {
    const turn = azimuth + 0.21 * Math.sin(seconds * 0.49 + phase)
    const pitch = elevation + 0.09 * Math.sin(seconds * 0.57 + phase * 0.71)
    const direction: Vector = [Math.cos(pitch) * Math.cos(turn), Math.sin(pitch), Math.cos(pitch) * Math.sin(turn)]
    const [baseX, baseY, scale] = project(origin)
    const [tipX, tipY] = project([
      origin[0] + direction[0] * 0.42,
      origin[1] + direction[1] * 0.42,
      origin[2] + direction[2] * 0.42,
    ])
    const angle = Math.atan2(tipY - baseY, tipX - baseX)
    const length = Math.hypot(tipX - baseX, tipY - baseY)
    const head = Math.min(9.5 * scale, length * 0.65)
    const capX = tipX - head * Math.cos(angle)
    const capY = tipY - head * Math.sin(angle)
    const wing = head * 0.42
    ctx.strokeStyle = ink
    ctx.fillStyle = ink
    ctx.globalAlpha = alpha * 0.48
    ctx.beginPath()
    ctx.arc(baseX, baseY, 2.3 * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = alpha
    ctx.lineWidth = 2.55 * scale
    ctx.beginPath()
    ctx.moveTo(baseX, baseY)
    ctx.lineTo(capX, capY)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(tipX, tipY)
    ctx.lineTo(capX - wing * Math.sin(angle), capY + wing * Math.cos(angle))
    ctx.lineTo(capX + wing * Math.sin(angle), capY - wing * Math.cos(angle))
    ctx.closePath()
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** Adds a gentle decorative animation. A normal image remains available on any device. */
export function mountLattice(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement
  const ctx = canvas.getContext('2d')
  const backdrop = document.createElement('canvas')
  const backdropCtx = backdrop.getContext('2d')
  if (!host || !ctx || !backdropCtx || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return () => {}

  const motion = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
  let onscreen = false
  let timer: number | undefined
  let transform = { scale: 1, x: 0, y: 0 }
  let seconds = 0
  let hasBackdrop = false

  function drawFrame() {
    if (!ctx) return
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(transform.scale, 0, 0, transform.scale, transform.x, transform.y)
    ctx.drawImage(backdrop, 0, 0)
    drawSpins(ctx, seconds)
    seconds += 1 / 12
  }

  function resize() {
    if (!host || !backdropCtx) return false
    const bounds = host.getBoundingClientRect()
    if (bounds.width === 0 || bounds.height === 0) return false
    const dpr = Math.min(window.devicePixelRatio, 1.5)
    canvas.width = Math.round(bounds.width * dpr)
    canvas.height = Math.round(bounds.height * dpr)
    const scale = Math.min(canvas.width / artworkWidth, canvas.height / artworkHeight)
    transform = { scale, x: (canvas.width - artworkWidth * scale) / 2, y: (canvas.height - artworkHeight * scale) / 2 }
    if (!hasBackdrop) {
      backdrop.width = artworkWidth
      backdrop.height = artworkHeight
      drawPlateScene(backdropCtx)
      hasBackdrop = true
    }
    drawFrame()
    return true
  }

  function update() {
    const shouldDraw = motion.matches && onscreen && !document.hidden
    if (!shouldDraw) {
      window.clearInterval(timer)
      timer = undefined
      canvas.hidden = true
    } else if (timer === undefined && resize()) {
      canvas.hidden = false
      timer = window.setInterval(drawFrame, 1000 / 12)
    }
  }

  const visibility = new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting
    update()
  })
  const size = new ResizeObserver(() => { if (timer !== undefined) resize() })
  visibility.observe(host)
  size.observe(host)
  motion.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  return () => {
    window.clearInterval(timer)
    canvas.hidden = true
    visibility.disconnect()
    size.disconnect()
    motion.removeEventListener('change', update)
    document.removeEventListener('visibilitychange', update)
  }
}

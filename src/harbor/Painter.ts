export type Point = [x: number, y: number]
export type Quad = [Point, Point, Point, Point]

/** Éclaircissement (positif) ou assombrissement (négatif) des trois faces visibles d'une boîte. */
export interface Tones {
  top: number
  front: number
  end: number
}

interface Rgb {
  r: number
  g: number
  b: number
}

/** Unités de dessin par unité de monde sur les faces peintes (textes, nervures, fenêtres). */
export const FACE_UNITS = 40

const DEFAULT_TONES: Tones = { top: 0.16, front: 0, end: -0.26 }
/** Teinte et force du voile bleu posé sur toutes les couleurs la nuit. */
const NIGHT_TINT: Rgb = { r: 8, g: 30, b: 52 }
const NIGHT_STRENGTH = 0.44
/** Point du quai autour duquel la vue pivote. */
const PIVOT = { x: 9, y: 0.5 }
const HEX_START = 0.26

const parseHex = (hex: string): Rgb => ({
  r: parseInt(hex.slice(1, 3), 16),
  g: parseInt(hex.slice(3, 5), 16),
  b: parseInt(hex.slice(5, 7), 16),
})

const toCss = ({ r, g, b }: Rgb) => `rgb(${r | 0},${g | 0},${b | 0})`

/**
 * Projection orthographique et primitives 3D au-dessus d'un canvas 2D.
 * Monde : x le long du quai, y vers le large du fond, z vers le haut.
 */
export class Painter {
  readonly ctx: CanvasRenderingContext2D
  scale = 40
  yaw = 0.47
  /** 0 = plein jour, 1 = pleine nuit. */
  night = 0

  private dpr = 1
  private originX = 0
  private originY = 0
  private axisX: Point = [1, 0]
  private axisY: Point = [0, 1]
  private axisZ = -1
  private colorCache = new Map<string, string>()
  private cachedNight = 0

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
  }

  setCamera(view: { yaw: number; pitch: number; scale: number; centerX: number; centerY: number }) {
    const { yaw, pitch, scale, centerX, centerY } = view
    this.yaw = yaw
    this.scale = scale
    this.axisX = [Math.cos(yaw) * scale, -Math.sin(yaw) * Math.sin(pitch) * scale]
    this.axisY = [-Math.sin(yaw) * scale, -Math.cos(yaw) * Math.sin(pitch) * scale]
    this.axisZ = -Math.cos(pitch) * scale
    this.originX = centerX - (PIVOT.x * this.axisX[0] + PIVOT.y * this.axisY[0])
    this.originY = centerY - (PIVOT.x * this.axisX[1] + PIVOT.y * this.axisY[1])
  }

  clear(width: number, height: number, dpr: number) {
    this.dpr = dpr
    if (this.cachedNight !== this.night) {
      this.colorCache.clear()
      this.cachedNight = this.night
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.ctx.clearRect(0, 0, width, height)
    this.ctx.lineCap = 'round'
    this.ctx.lineJoin = 'round'
  }

  project(x: number, y: number, z: number): Point {
    return [
      this.originX + x * this.axisX[0] + y * this.axisY[0],
      this.originY + x * this.axisX[1] + y * this.axisY[1] + z * this.axisZ,
    ]
  }

  /** Couleur éclairée : `light` > 0 éclaircit, < 0 assombrit, puis la nuit voile le tout. */
  shade(hex: string, light = 0): string {
    const key = `${hex}${light}`
    const cached = this.colorCache.get(key)
    if (cached) return cached
    const base = parseHex(hex)
    const veil = this.night * NIGHT_STRENGTH
    const channel = (value: number, tint: number) => {
      const lit = light < 0 ? value * (1 + light) : value + (255 - value) * light
      return lit * (1 - veil) + tint * veil
    }
    const color = toCss({
      r: channel(base.r, NIGHT_TINT.r),
      g: channel(base.g, NIGHT_TINT.g),
      b: channel(base.b, NIGHT_TINT.b),
    })
    this.colorCache.set(key, color)
    return color
  }

  /** Fondu entre une couleur de jour et une couleur de nuit choisies à la main. */
  dayNight(day: string, night: string): string {
    const a = parseHex(day)
    const b = parseHex(night)
    const mix = (from: number, to: number) => from + (to - from) * this.night
    return toCss({ r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b) })
  }

  polygon(points: Point[], fill?: string | CanvasGradient) {
    const { ctx } = this
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    if (!fill) return
    ctx.fillStyle = fill
    ctx.fill()
    if (typeof fill !== 'string') return
    // Un trait fin de la même couleur masque les jointures entre faces.
    ctx.strokeStyle = fill
    ctx.lineWidth = 0.6
    ctx.stroke()
  }

  line(from: Point, to: Point, color: string, width: number) {
    const { ctx } = this
    ctx.beginPath()
    ctx.moveTo(...from)
    ctx.lineTo(...to)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }

  /** Boîte alignée sur les axes. Renvoie ses trois faces visibles, pour les clics. */
  box(
    origin: { x: number; y: number; z: number },
    size: { w: number; d: number; h: number },
    color: string,
    tones: Tones = DEFAULT_TONES,
  ): Quad[] {
    const { x, y, z } = origin
    const { w, d, h } = size
    const front: Quad = [
      this.project(x, y, z),
      this.project(x + w, y, z),
      this.project(x + w, y, z + h),
      this.project(x, y, z + h),
    ]
    const top: Quad = [
      this.project(x, y, z + h),
      this.project(x + w, y, z + h),
      this.project(x + w, y + d, z + h),
      this.project(x, y + d, z + h),
    ]
    const end: Quad = [
      this.project(x, y, z),
      this.project(x, y + d, z),
      this.project(x, y + d, z + h),
      this.project(x, y, z + h),
    ]
    this.polygon(end, this.shade(color, tones.end))
    this.polygon(front, this.shade(color, tones.front))
    this.polygon(top, this.shade(color, tones.top))
    return [front, top, end]
  }

  /** Dessine à plat sur une face avant : x vers la droite, y vers le bas, depuis le coin haut gauche. */
  onFront(x: number, y: number, z: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    this.onPlane(this.project(x, y, z), [0, -this.axisZ], draw)
  }

  /** Dessine à plat sur le sol : x le long du quai, y vers le spectateur. */
  onGround(x: number, y: number, z: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    this.onPlane(this.project(x, y, z), [-this.axisY[0], -this.axisY[1]], draw)
  }

  private onPlane(origin: Point, down: Point, draw: (ctx: CanvasRenderingContext2D) => void) {
    const { ctx, dpr } = this
    const k = dpr / FACE_UNITS
    ctx.save()
    ctx.setTransform(
      this.axisX[0] * k,
      this.axisX[1] * k,
      down[0] * k,
      down[1] * k,
      origin[0] * dpr,
      origin[1] * dpr,
    )
    draw(ctx)
    ctx.restore()
  }

  /** Tronc de prisme hexagonal (le phare). Les faces de dos ne sont pas dessinées. */
  hexPrism(
    center: { x: number; y: number },
    span: { z0: number; z1: number; r0: number; r1: number },
    color: string,
    glowing = false,
  ) {
    const { z0, z1, r0, r1 } = span
    const corner = (i: number, r: number, z: number) => {
      const angle = HEX_START + (i * Math.PI) / 3
      return this.project(center.x + r * Math.cos(angle), center.y + r * Math.sin(angle), z)
    }
    for (let i = 0; i < 6; i++) {
      const middle = HEX_START + ((i + 0.5) * Math.PI) / 3
      const nx = Math.cos(middle)
      const ny = Math.sin(middle)
      if (nx * Math.sin(this.yaw) + ny * Math.cos(this.yaw) > 0.02) continue
      const light = Math.max(-0.32, Math.min(0.08, -0.17 + 0.3 * (nx * 0.55 - ny * 0.6)))
      this.polygon(
        [corner(i, r0, z0), corner(i + 1, r0, z0), corner(i + 1, r1, z1), corner(i, r1, z1)],
        glowing ? color : this.shade(color, light),
      )
    }
    this.polygon(
      Array.from({ length: 6 }, (_, i) => corner(i, r1, z1)),
      glowing ? color : this.shade(color, 0.1),
    )
  }
}

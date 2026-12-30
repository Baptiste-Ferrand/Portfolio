import type { Point, Quad } from './Painter'
import type { Paint } from './palette'
import { FACE_UNITS, type Painter } from './Painter'
import { HULL, INK, LAMP, PAINTS, RED, STEEL, WHITE, YELLOW } from './palette'

/** Longueur d'une année sur le quai. */
export const YEAR = 2.55
export const FIRST_YEAR = 2018
export const LAST_YEAR = 2025
export const BOX_HEIGHT = 1.18
export const BOX_DEPTH = 1.15
/** Hauteur du sol du quai, et profondeur à laquelle la pile est posée. */
export const QUAY_LEVEL = 0.7
export const STACK_Y = 1.5
export const GANTRY_HEIGHT = 6.4

const WATER_LEVEL = -0.5
const FRONT_RAIL = -1.05
const BACK_RAIL = 4.3
const QUAY = { from: -4.6, to: 46, front: -2.1, back: 5.4 }
export const LIGHTHOUSE = { x: 22.4, y: 3.2 }
const LIGHTHOUSE_BANDS = 5
const BAND_HEIGHT = 1.12
const LANTERN_LEVEL = QUAY_LEVEL + 0.35 + LIGHTHOUSE_BANDS * BAND_HEIGHT
export const LIGHTHOUSE_TOP = LANTERN_LEVEL + 1.5

const HOT_TONES = { top: 0.34, front: 0.1, end: -0.18 }

export interface Crane {
  x: number
  y: number
  /** Hauteur du palonnier. */
  z: number
  /** Demi-écart entre les deux portiques. */
  reach: number
}

export interface Ripple {
  x: number
  y: number
  length: number
  phase: number
}

const font = (size: number) => `800 expanded ${size}px "Archivo Variable", sans-serif`

export function createRipples(count = 90): Ripple[] {
  // Pseudo-aléatoire déterministe : la mer est la même à chaque visite.
  const noise = (i: number) => {
    const v = Math.sin(i * 127.1 + 11.7) * 43758.5453
    return v - Math.floor(v)
  }
  return Array.from({ length: count }, (_, i) => ({
    x: noise(i) * 52 - 18,
    y: noise(i + 200) * 34 - 20,
    length: 0.5 + noise(i + 400) * 1.5,
    phase: noise(i + 600) * Math.PI * 2,
  }))
}

export function drawWater(p: Painter, ripples: Ripple[], time: number) {
  const { ctx } = p
  ctx.beginPath()
  for (const r of ripples) {
    const drift = Math.sin(time * 0.5 + r.phase) * 0.35
    const length = r.length * (0.7 + 0.3 * Math.sin(time * 0.7 + r.phase))
    ctx.moveTo(...p.project(r.x + drift, r.y, WATER_LEVEL))
    ctx.lineTo(...p.project(r.x + drift + length, r.y, WATER_LEVEL))
  }
  ctx.strokeStyle = p.dayNight('#BFD2D5', '#17394C')
  ctx.lineWidth = Math.max(1, p.scale * 0.05)
  ctx.stroke()
}

const waterShadow = (p: Painter) => p.dayNight('#BCD0D3', '#081C2A')
const groundShadow = (p: Painter) => p.dayNight('#A6B7BC', '#3A5060')

/** Rectangle à plat, en coordonnées du monde. */
function flat(p: Painter, x0: number, x1: number, y0: number, y1: number, z: number, fill: string) {
  p.polygon([p.project(x0, y0, z), p.project(x1, y0, z), p.project(x1, y1, z), p.project(x0, y1, z)], fill)
}

export function drawQuay(p: Painter) {
  const { from, to, front, back } = QUAY
  flat(p, from, to, front - 1, front, WATER_LEVEL, waterShadow(p))
  p.box(
    { x: from, y: front, z: WATER_LEVEL },
    { w: to - from, d: back - front, h: QUAY_LEVEL - WATER_LEVEL },
    '#C3CFD1',
    { top: 0.42, front: -0.12, end: -0.3 },
  )
  p.onFront(from, front, QUAY_LEVEL, (ctx) => {
    ctx.fillStyle = p.shade(YELLOW)
    ctx.fillRect(0, 0, (to - from) * FACE_UNITS, 5)
    ctx.fillStyle = p.shade(INK)
    for (let i = 0; i < 22; i++) ctx.fillRect(30 + i * 92, 14, 14, 26) // défenses
  })
  for (const y of [FRONT_RAIL, BACK_RAIL]) {
    p.line(p.project(-3.6, y, QUAY_LEVEL), p.project(24, y, QUAY_LEVEL), p.shade(STEEL), Math.max(1, p.scale * 0.07))
  }
  // Années peintes au sol, au pied de la pile.
  p.onGround(0, -0.05, QUAY_LEVEL, (ctx) => {
    ctx.fillStyle = p.dayNight('#47626F', '#A3B9C2')
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.font = font(22)
    for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
      const x = (year - FIRST_YEAR) * YEAR * FACE_UNITS
      ctx.fillRect(x - 1, -58, 2, 26)
      ctx.fillText(String(year), x, -12)
    }
  })
}

export function drawStackShadow(p: Painter) {
  flat(p, 0, (LAST_YEAR - FIRST_YEAR) * YEAR, STACK_Y - 0.5, STACK_Y, QUAY_LEVEL, groundShadow(p))
}

export function drawLiftedShadow(p: Painter, x: number, width: number, y: number) {
  flat(p, x, x + width, y - 0.3, y + 0.7, QUAY_LEVEL, groundShadow(p))
}

/** Coupe le nom sur deux lignes et réduit le corps jusqu'à ce qu'il tienne sur la tôle. */
function fitLabel(ctx: CanvasRenderingContext2D, label: string, maxWidth: number) {
  let lines = [label]
  let size = 21
  ctx.font = font(size)
  const words = label.split(' ')
  if (ctx.measureText(label).width > maxWidth && words.length > 1) {
    const half = Math.ceil(words.length / 2)
    lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')]
    size = 16.5
    ctx.font = font(size)
  }
  const widest = Math.max(...lines.map((line) => ctx.measureText(line).width))
  if (widest > maxWidth) {
    size *= maxWidth / widest
    ctx.font = font(size)
  }
  return { lines, size }
}

export function drawContainer(
  p: Painter,
  origin: { x: number; y: number; z: number },
  width: number,
  paint: Paint,
  label: string,
  highlighted = false,
): Quad[] {
  const faces = p.box(origin, { w: width, d: BOX_DEPTH, h: BOX_HEIGHT }, paint.body, highlighted ? HOT_TONES : undefined)
  p.onFront(origin.x, origin.y, origin.z + BOX_HEIGHT, (ctx) => {
    const w = width * FACE_UNITS
    const h = BOX_HEIGHT * FACE_UNITS
    const ribs = Math.round(w / 6.4)
    const step = (w - 8) / ribs
    ctx.beginPath()
    for (let i = 1; i < ribs; i++) {
      ctx.moveTo(4 + i * step, 4)
      ctx.lineTo(4 + i * step, h - 4)
    }
    ctx.strokeStyle = `rgba(4,20,32,${paint.ribs})`
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.strokeStyle = p.shade(paint.body, -0.3)
    ctx.lineWidth = 2.6
    ctx.strokeRect(1.3, 1.3, w - 2.6, h - 2.6)

    const { lines, size } = fitLabel(ctx, label, w - 19)
    ctx.fillStyle = p.shade(paint.label)
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => {
      ctx.fillText(line, 10, h / 2 + 1 + (i - (lines.length - 1) / 2) * size * 1.06)
    })
  })
  // Barres de fermeture sur la porte.
  const bars = p.shade(paint.body, -0.45)
  for (const k of [0.3, 0.5, 0.7]) {
    const y = origin.y + BOX_DEPTH * k
    p.line(
      p.project(origin.x, y, origin.z + 0.1),
      p.project(origin.x, y, origin.z + BOX_HEIGHT - 0.1),
      bars,
      Math.max(0.6, p.scale * 0.028),
    )
  }
  return faces
}

const LEG = 0.24

function drawLeg(p: Painter, x: number, y: number) {
  p.box(
    { x: x - LEG / 2, y: y - LEG / 2, z: QUAY_LEVEL },
    { w: LEG, d: LEG, h: GANTRY_HEIGHT - QUAY_LEVEL },
    YELLOW,
    { top: 0.1, front: 0, end: -0.2 },
  )
}

export function drawCraneBack(p: Painter, crane: Crane) {
  const { x, reach } = crane
  drawLeg(p, x + reach, BACK_RAIL)
  drawLeg(p, x - reach, BACK_RAIL)
  p.box({ x: x - reach, y: BACK_RAIL - 0.1, z: 2.2 }, { w: 2 * reach, d: 0.18, h: 0.18 }, YELLOW)
}

export function drawCraneFront(p: Painter, crane: Crane) {
  const { x, y, z, reach } = crane
  const cable = p.shade(INK, p.night > 0 ? 0.35 : 0)
  for (const dx of [-0.5, 0.5]) {
    for (const dy of [-0.35, 0.35]) {
      p.line(
        p.project(x + dx, y + dy, GANTRY_HEIGHT),
        p.project(x + dx, y + dy, z + 0.14),
        cable,
        Math.max(0.7, p.scale * 0.025),
      )
    }
  }
  p.box({ x: x - 0.95, y: y - 0.45, z }, { w: 1.9, d: 0.9, h: 0.14 }, YELLOW) // palonnier
  drawLeg(p, x + reach, FRONT_RAIL)
  p.box({ x: x - reach, y: FRONT_RAIL - 0.08, z: 2.2 }, { w: 2 * reach, d: 0.18, h: 0.18 }, YELLOW)
  drawLeg(p, x - reach, FRONT_RAIL)
  const beam = { w: 0.32, d: 9.2, h: 0.36 }
  p.box({ x: x + reach - 0.16, y: -3.4, z: GANTRY_HEIGHT }, beam, YELLOW)
  p.box({ x: x - reach, y: y - 0.3, z: GANTRY_HEIGHT + 0.04 }, { w: 2 * reach, d: 0.6, h: 0.3 }, INK) // chariot
  p.box({ x: x - reach - 0.16, y: -3.4, z: GANTRY_HEIGHT }, beam, YELLOW)
}

export function drawLighthouse(p: Painter) {
  let z = QUAY_LEVEL
  p.hexPrism(LIGHTHOUSE, { z0: z, z1: z + 0.35, r0: 1.7, r1: 1.7 }, STEEL)
  z += 0.35
  for (let i = 0; i < LIGHTHOUSE_BANDS; i++) {
    const r = 1.06 - i * 0.1
    p.hexPrism(LIGHTHOUSE, { z0: z, z1: z + BAND_HEIGHT, r0: r, r1: r - 0.1 }, i % 2 ? WHITE : RED)
    z += BAND_HEIGHT
  }
  const lit = p.night > 0.5
  p.hexPrism(LIGHTHOUSE, { z0: z, z1: z + 0.16, r0: 0.9, r1: 0.9 }, INK)
  p.hexPrism(LIGHTHOUSE, { z0: z + 0.16, z1: z + 0.95, r0: 0.42, r1: 0.42 }, lit ? LAMP : YELLOW, lit)
  p.hexPrism(LIGHTHOUSE, { z0: z + 0.95, z1: z + 1.45, r0: 0.66, r1: 0.05 }, INK)
}

/** Les deux faisceaux du phare, visibles de nuit seulement. */
export function drawBeam(p: Painter, time: number) {
  if (p.night < 0.05) return
  const { ctx } = p
  const z = LANTERN_LEVEL + 0.55
  const length = 19
  const spread = 0.075
  const lamp = p.project(LIGHTHOUSE.x, LIGHTHOUSE.y, z)
  const tip = (angle: number) =>
    p.project(LIGHTHOUSE.x + length * Math.cos(angle), LIGHTHOUSE.y + length * Math.sin(angle), z)

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const offset of [0, Math.PI]) {
    const angle = time * 0.42 + offset + 2.2
    // Le faisceau qui vient vers le spectateur est plus discret, pour ne pas voiler la scène.
    const towardViewer = Math.cos(angle) * 0.45 + Math.sin(angle) * 0.9 < 0
    const a = tip(angle - spread)
    const b = tip(angle + spread)
    const radius = Math.hypot((a[0] + b[0]) / 2 - lamp[0], (a[1] + b[1]) / 2 - lamp[1]) || 1
    const light = ctx.createRadialGradient(lamp[0], lamp[1], 2, lamp[0], lamp[1], radius)
    light.addColorStop(0, `rgba(255,214,110,${0.6 * (towardViewer ? 0.5 : 1) * p.night})`)
    light.addColorStop(1, 'rgba(255,214,110,0)')
    p.polygon([lamp, a, b], light)
  }
  ctx.restore()
}

/** La capitainerie, au bout du quai. */
export function drawOffice(p: Painter) {
  p.box({ x: -3.9, y: 1.7, z: QUAY_LEVEL }, { w: 2.3, d: 2.2, h: 1.9 }, WHITE)
  p.box({ x: -4.05, y: 1.55, z: QUAY_LEVEL + 1.9 }, { w: 2.6, d: 2.5, h: 0.2 }, INK)
  p.onFront(-3.9, 1.7, QUAY_LEVEL + 1.9, (ctx) => {
    ctx.fillStyle = p.night > 0.5 ? LAMP : p.shade(PAINTS.ecole.body)
    for (const x of [10, 34, 58]) ctx.fillRect(x, 14, 18, 20)
    ctx.fillStyle = p.shade(INK)
    ctx.fillRect(36, 46, 15, 30)
  })
  const mast = p.shade(INK, p.night > 0 ? 0.35 : 0)
  const top = p.project(-2.2, 3.1, QUAY_LEVEL + 3.2)
  p.line(p.project(-2.2, 3.1, QUAY_LEVEL + 2.1), top, mast, Math.max(1, p.scale * 0.045))
  p.line(
    p.project(-2.5, 3.1, QUAY_LEVEL + 2.8),
    p.project(-1.9, 3.1, QUAY_LEVEL + 2.8),
    mast,
    Math.max(1, p.scale * 0.035),
  )
  if (p.night > 0.5) {
    p.ctx.fillStyle = '#FF6A4D'
    p.ctx.beginPath()
    p.ctx.arc(top[0], top[1], p.scale * 0.07, 0, Math.PI * 2)
    p.ctx.fill()
  }
}

const SHIP_AXIS = -5.9
const SHIP_FRONT = -7.3
const SHIP_BACK = -4.5
/** Contour du pont, proue à gauche. */
const DECK: Point[] = [
  [4.2, SHIP_AXIS],
  [6.1, SHIP_FRONT],
  [18.4, SHIP_FRONT],
  [18.9, SHIP_FRONT + 0.5],
  [18.9, SHIP_BACK - 0.5],
  [18.4, SHIP_BACK],
  [6.1, SHIP_BACK],
]

const lerp = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** Point de la coque sous la flottaison : la proue est en retrait, les flancs resserrés. */
const keel = ([x, y]: Point): Point => [x < 5 ? x + 1 : x - 0.12, SHIP_AXIS + (y - SHIP_AXIS) * 0.86]

function drawHullSide(p: Painter, a: Point, b: Point, z: number, rim: number) {
  const lowA = keel(a)
  const lowB = keel(b)
  const midA = lerp(lowA, a, 0.36)
  const midB = lerp(lowB, b, 0.36)
  const length = Math.hypot(b[1] - a[1], b[0] - a[0])
  const light = Math.max(-0.35, (-(b[1] - a[1]) / length) * 0.2 - 0.02)
  p.polygon(
    [p.project(...lowA, WATER_LEVEL), p.project(...lowB, WATER_LEVEL), p.project(...midB, z + 0.4), p.project(...midA, z + 0.4)],
    p.shade(RED, light),
  )
  p.polygon(
    [p.project(...midA, z + 0.4), p.project(...midB, z + 0.4), p.project(...b, rim), p.project(...a, rim)],
    p.shade(HULL, light * 0.8),
  )
}

export interface Cargo {
  label: string
  paint: Paint
}

/** Emplacements sur le pont, de la proue au château. Au-delà de trois, on empile un second niveau. */
const HOLDS = [
  { x: 6.2, width: 3.3 },
  { x: 9.6, width: 3 },
  { x: 12.7, width: 3.1 },
]
const DECK_LEVEL = WATER_LEVEL + 1

/** Hauteur de la pile au milieu du navire, là où se pose l'étiquette « Projets ». */
export const cargoTop = (count: number) => DECK_LEVEL + BOX_HEIGHT * (count > HOLDS.length + 1 ? 2 : 1)

/** Le navire amarré, qui porte les projets. `bob` = roulis vertical. */
export function drawShip(p: Painter, cargo: Cargo[], bob: number) {
  const z = WATER_LEVEL + bob
  const deck = z + 1
  const rim = deck + 0.28
  const [bow, frontLeft, frontRight] = DECK as [Point, Point, Point]

  p.polygon(DECK.map(([x, y]) => p.project(x + 0.5, y - 0.35, WATER_LEVEL)), waterShadow(p))
  p.polygon(DECK.map(([x, y]) => p.project(x, y, rim)), p.shade(HULL, 0.14))
  p.polygon(
    DECK.map(([x, y]) => p.project(x + (x < 5 ? 0.35 : x > 18 ? -0.2 : 0), SHIP_AXIS + (y - SHIP_AXIS) * 0.9, deck)),
    p.shade('#8FA6AD'),
  )

  // Château
  p.box({ x: 16.2, y: SHIP_FRONT + 0.5, z: deck }, { w: 1.7, d: 1.8, h: 1.9 }, WHITE)
  p.box({ x: 16, y: SHIP_FRONT + 0.3, z: deck + 1.9 }, { w: 2.1, d: 2.2, h: 0.2 }, RED)
  p.onFront(16.2, SHIP_FRONT + 0.5, deck + 1.9, (ctx) => {
    ctx.fillStyle = p.night > 0.5 ? LAMP : p.shade(HULL)
    for (const x of [9, 25, 41]) {
      ctx.fillRect(x, 10, 11, 13)
      ctx.fillRect(x, 38, 11, 13)
    }
  })

  // Niveau par niveau, et du plus loin au plus proche
  cargo
    .map((item, index) => ({ ...item, hold: index % HOLDS.length, tier: Math.floor(index / HOLDS.length) }))
    .sort((a, b) => a.tier - b.tier || b.hold - a.hold)
    .forEach(({ label, paint, hold, tier }) => {
      const { x, width } = HOLDS[hold]!
      drawContainer(p, { x, y: SHIP_AXIS - 0.6, z: deck + tier * BOX_HEIGHT }, width, paint, label)
    })

  drawHullSide(p, bow, frontLeft, z, rim)
  drawHullSide(p, frontLeft, frontRight, z, rim)
}

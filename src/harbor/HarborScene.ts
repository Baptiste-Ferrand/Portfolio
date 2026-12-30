import type { Point, Quad } from './Painter'
import type { Cargo, Crane } from './scenery'
import type { Stage } from '@/types/stage'
import { Painter } from './Painter'
import { PAINTS } from './palette'
import {
  BOX_HEIGHT,
  FIRST_YEAR,
  LIGHTHOUSE,
  LIGHTHOUSE_TOP,
  QUAY_LEVEL,
  STACK_Y,
  YEAR,
  cargoTop,
  createRipples,
  drawBeam,
  drawContainer,
  drawCraneBack,
  drawCraneFront,
  drawLiftedShadow,
  drawLighthouse,
  drawOffice,
  drawQuay,
  drawShip,
  drawStackShadow,
  drawWater,
} from './scenery'

export type Place = 'projets' | 'parcours' | 'concepts' | 'contact'
export type Places = Record<Place, Point>

interface Box {
  stage: Stage
  x: number
  width: number
  z: number
  /** Décalages animés par rapport à la place dans la pile. */
  dy: number
  dz: number
}

export interface HarborOptions {
  stages: Stage[]
  /** Conteneurs du navire. */
  cargo: Cargo[]
  night: boolean
  reducedMotion: boolean
  /** Étape déposée par le portique à l'ouverture de la page. */
  introStageId?: string
  /** Appelé après chaque image, avec la position à l'écran des lieux du port. */
  onFrame?: (places: Places, view: { width: number; small: boolean }) => void
}

/** Distance dont un conteneur sort de la pile quand on le choisit. */
const PULL = -1.95
const LIFTED_Z = 1.75
const CRANE_PARKING = { x: 19.4, z: 5.2, reach: 1.25 }
const INTRO = { delay: 0.35, duration: 1.7, height: 1.93 }
const SMALL_VIEW = 760

const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)

function contains(quad: Quad, x: number, y: number) {
  let side = 0
  for (let i = 0; i < 4; i++) {
    const a = quad[i]!
    const b = quad[(i + 1) % 4]!
    const cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
    if (cross === 0) continue
    if (side === 0) side = Math.sign(cross)
    else if (Math.sign(cross) !== side) return false
  }
  return true
}

/**
 * Le port de la page d'accueil : la pile de conteneurs est le parcours, le navire porte
 * les projets, le phare mène aux concepts. Ne dessine que lorsque le canvas est visible.
 */
export class HarborScene {
  private readonly canvas: HTMLCanvasElement
  private readonly options: HarborOptions
  private readonly painter: Painter
  private readonly boxes: Box[]
  private readonly ripples = createRipples()
  private readonly resizeObserver: ResizeObserver
  private readonly visibilityObserver: IntersectionObserver

  private crane: Crane = { x: CRANE_PARKING.x, y: STACK_Y + 0.6, z: CRANE_PARKING.z, reach: CRANE_PARKING.reach }
  private targets: Array<{ id: string; face: Quad }> = []
  private selectedId: string | null = null
  private hoveredId: string | null = null
  private intro: { box: Box; elapsed: number } | null = null

  private width = 0
  private height = 0
  private dpr = 1
  private small = false
  private nightTarget: number
  private pointer = { x: 0, y: 0 }
  private look = { x: 0, y: 0 }
  private tilt = 0
  private time = 0
  private lastFrame = 0
  private frameId = 0
  private visible = true
  private destroyed = false

  constructor(canvas: HTMLCanvasElement, options: HarborOptions) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D indisponible')
    this.canvas = canvas
    this.options = options
    this.painter = new Painter(ctx)
    this.nightTarget = options.night ? 1 : 0
    this.painter.night = this.nightTarget
    this.boxes = options.stages.map((stage) => ({
      stage,
      x: (stage.from - FIRST_YEAR) * YEAR + 0.04,
      width: (stage.to - stage.from) * YEAR - 0.08,
      z: QUAY_LEVEL + stage.tier * BOX_HEIGHT,
      dy: 0,
      dz: 0,
    }))

    const introBox = this.boxes.find((box) => box.stage.id === options.introStageId)
    if (introBox && !options.reducedMotion) {
      introBox.dz = INTRO.height
      this.intro = { box: introBox, elapsed: 0 }
    }

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.visibilityObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? true
      this.requestFrame()
    })
    this.visibilityObserver.observe(canvas)
    // Les noms sont peints dans le canvas : on redessine quand la police est prête.
    document.fonts.load('800 expanded 20px "Archivo Variable"').then(
      () => this.requestFrame(),
      () => {},
    )
    this.resize()
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.frameId)
    this.resizeObserver.disconnect()
    this.visibilityObserver.disconnect()
  }

  setNight(night: boolean) {
    this.nightTarget = night ? 1 : 0
    this.requestFrame()
  }

  setReducedMotion(reduced: boolean) {
    this.options.reducedMotion = reduced
    this.requestFrame()
  }

  /** Inclinaison de la caméra pendant que l'accueil défile, de 0 à 1. */
  setScroll(progress: number) {
    this.tilt = Math.max(0, Math.min(1, progress)) * 0.3
    this.requestFrame()
  }

  select(id: string | null) {
    if (this.selectedId === id) return
    this.selectedId = id
    this.intro = null
    this.requestFrame()
  }

  /** Suit la souris : léger effet de parallaxe et conteneur survolé. */
  pointerMove(clientX: number, clientY: number) {
    const { x, y, rect } = this.toLocal(clientX, clientY)
    this.pointer = { x: (x / rect.width - 0.5) * 2, y: (y / rect.height - 0.5) * 2 }
    this.hoveredId = this.stageAt(x, y)
    this.canvas.style.cursor = this.hoveredId ? 'pointer' : ''
    this.requestFrame()
  }

  pointerLeave() {
    this.pointer = { x: 0, y: 0 }
    this.hoveredId = null
    this.canvas.style.cursor = ''
    this.requestFrame()
  }

  pick(clientX: number, clientY: number): string | null {
    const { x, y } = this.toLocal(clientX, clientY)
    return this.stageAt(x, y)
  }

  private toLocal(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top, rect }
  }

  private stageAt(x: number, y: number): string | null {
    // Les dernières faces dessinées sont au premier plan.
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const target = this.targets[i]!
      if (contains(target.face, x, y)) return target.id
    }
    return null
  }

  private resize() {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth || !clientHeight) return
    this.width = clientWidth
    this.height = clientHeight
    this.dpr = Math.min(2, window.devicePixelRatio || 1)
    this.canvas.width = Math.round(clientWidth * this.dpr)
    this.canvas.height = Math.round(clientHeight * this.dpr)
    this.small = clientWidth < SMALL_VIEW
    // Redimensionner efface le canvas : on redessine tout de suite pour éviter un clignotement.
    this.render()
    this.requestFrame()
  }

  private requestFrame() {
    if (this.frameId || this.destroyed) return
    this.lastFrame = 0
    this.frameId = requestAnimationFrame(this.frame)
  }

  private frame = (now: number) => {
    this.frameId = 0
    if (this.destroyed || !this.width) return
    if (this.options.reducedMotion) {
      // Sans animation : on avance jusqu'à l'état final, puis on dessine une seule image.
      for (let i = 0; i < 6; i++) this.update(0, true)
      this.render()
      return
    }
    const dt = this.lastFrame ? Math.min(0.05, (now - this.lastFrame) / 1000) : 0.016
    this.lastFrame = now
    this.time += dt
    this.update(dt, false)
    this.render()
    if (this.visible) this.frameId = requestAnimationFrame(this.frame)
  }

  private update(dt: number, instant: boolean) {
    const ease = (speed: number) => (instant ? 1 : 1 - Math.exp(-dt * speed))
    const { painter, crane } = this

    painter.night += (this.nightTarget - painter.night) * ease(3.2)
    if (Math.abs(painter.night - this.nightTarget) < 0.004) painter.night = this.nightTarget
    this.look.x += ((instant ? 0 : this.pointer.x) - this.look.x) * ease(3)
    this.look.y += ((instant ? 0 : this.pointer.y) - this.look.y) * ease(3)

    const selected = this.boxes.find((box) => box.stage.id === this.selectedId)
    if (this.intro) this.playIntro(this.intro, dt)

    for (const box of this.boxes) {
      if (box === this.intro?.box) continue
      const { dy, dz } = box === selected ? this.liftTarget(box, instant) : this.restTarget(box, selected)
      box.dy += (dy - box.dy) * ease(5)
      box.dz += (dz - box.dz) * ease(5)
    }

    if (selected) {
      crane.x += (selected.x + selected.width / 2 - crane.x) * ease(4.2)
      crane.reach += (selected.width / 2 + 0.8 - crane.reach) * ease(4.2)
      crane.y += (STACK_Y + 0.6 + selected.dy - crane.y) * ease(6)
      crane.z += (selected.z + selected.dz + BOX_HEIGHT - crane.z) * ease(6)
    } else if (!this.intro) {
      crane.z += (CRANE_PARKING.z - crane.z) * ease(2.4)
      if (crane.z > 4.7) {
        crane.x += (CRANE_PARKING.x - crane.x) * ease(1.6)
        crane.reach += (CRANE_PARKING.reach - crane.reach) * ease(1.6)
      }
    }
  }

  /** Le portique dépose le conteneur le plus récent. */
  private playIntro(intro: { box: Box; elapsed: number }, dt: number) {
    const { box } = intro
    intro.elapsed += dt
    const progress = Math.min(1, Math.max(0, (intro.elapsed - INTRO.delay) / INTRO.duration))
    box.dz = INTRO.height * (1 - easeInOut(progress))
    this.crane = {
      x: box.x + box.width / 2,
      y: STACK_Y + 0.6,
      z: box.z + box.dz + BOX_HEIGHT,
      reach: box.width / 2 + 0.8,
    }
    if (progress >= 1) this.intro = null
  }

  /** Conteneur choisi : il sort de la pile quand le portique arrive, puis se fait lever. */
  private liftTarget(box: Box, instant: boolean) {
    const craneReady = Math.abs(this.crane.x - (box.x + box.width / 2)) < 0.5
    if (!craneReady) return { dy: 0, dz: 0 }
    const out = Math.abs(box.dy) > 1.2
    const sway = instant ? 0 : Math.sin(this.time * 1.3) * 0.05
    return { dy: PULL, dz: out ? LIFTED_Z + QUAY_LEVEL - box.z + sway : 0 }
  }

  /** Autres conteneurs : à leur place, ou un cran plus bas si leur appui vient de partir. */
  private restTarget(box: Box, selected: Box | undefined) {
    const lostSupport =
      selected !== undefined &&
      box.stage.tier > selected.stage.tier &&
      Math.min(box.stage.to, selected.stage.to) > Math.max(box.stage.from, selected.stage.from) &&
      Math.abs(selected.dy) > 1.1
    // Un conteneur encore levé redescend d'abord, puis rentre dans la pile.
    return { dy: box.dz > 0.12 ? PULL : 0, dz: lostSupport ? -BOX_HEIGHT : 0 }
  }

  private render() {
    const { painter: p, width, height, small } = this
    p.clear(width, height, this.dpr)
    p.setCamera({
      yaw: 0.47 + this.look.x * 0.07,
      pitch: 0.5 - this.look.y * 0.035 + this.tilt,
      scale: small ? Math.max(14, width / 21.5) : Math.min(width / 34, height / 19.45, 60),
      centerX: width * (small ? 0.47 : 0.615),
      centerY: height * (small ? 0.68 : 0.762),
    })

    drawWater(p, this.ripples, this.time)
    drawQuay(p)
    drawLighthouse(p)
    drawCraneBack(p, this.crane)
    this.renderStack()
    drawCraneFront(p, this.crane)
    drawOffice(p)
    drawShip(p, this.options.cargo, this.options.reducedMotion ? 0 : Math.sin(this.time * 0.8) * 0.06)
    drawBeam(p, this.time)

    this.options.onFrame?.(
      {
        projets: p.project(11.3, -5.9, cargoTop(this.options.cargo.length) + 0.62),
        parcours: p.project(8.6, STACK_Y + 0.5, QUAY_LEVEL + 3 * BOX_HEIGHT),
        concepts: p.project(LIGHTHOUSE.x, LIGHTHOUSE.y, LIGHTHOUSE_TOP),
        contact: p.project(-2.8, 2.6, QUAY_LEVEL + 2.2),
      },
      { width, small },
    )
  }

  private renderStack() {
    const { painter: p } = this
    const isOut = (box: Box) => Math.abs(box.dy) > 0.02 || box.dz > 0.02
    const stacked = this.boxes.filter((box) => !isOut(box)).sort((a, b) => a.stage.tier - b.stage.tier || b.x - a.x)
    const out = this.boxes.filter(isOut).sort((a, b) => b.x - a.x)

    drawStackShadow(p)
    for (const box of out) {
      if (box.dy < -0.5) drawLiftedShadow(p, box.x, box.width, STACK_Y + box.dy)
    }
    this.targets = []
    for (const box of [...stacked, ...out]) {
      const { id, label, domain } = box.stage
      const faces = drawContainer(
        p,
        { x: box.x, y: STACK_Y + box.dy, z: box.z + box.dz },
        box.width,
        PAINTS[domain],
        label,
        id === this.hoveredId || id === this.selectedId,
      )
      for (const face of faces) this.targets.push({ id, face })
    }
  }
}

import { OrthographicCamera, Vector2, Vector3, MathUtils } from 'three'
import { cameraConfig as cfg } from '../GAME_CONFIG'

export class FarmCamera {
  camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 180)
  private width = 1
  private height = 1
  private unit = 1
  private minZoom = cfg.minZoom
  private goal = new Vector3(0, 0, 1)
  private view = this.goal.clone()
  private pointers = new Map<number, Vector2>()
  private start = new Vector2()
  private velocity = new Vector2()
  private sampleTime = 0
  private pinched = false
  private dragged = false
  private blocked = false
  block(blocked: boolean) {
    this.blocked = blocked
    if (!blocked) return
    this.pointers.clear()
    this.velocity.set(0, 0)
    this.goal.copy(this.view)
  }
  private cleanup = new AbortController()

  constructor(
    private canvas: HTMLCanvasElement,
    private wake: () => void,
    private onTap?: (point: Vector2) => void,
  ) {
    const signal = this.cleanup.signal
    canvas.addEventListener('pointerdown', this.down, { signal })
    canvas.addEventListener('pointermove', this.move, { signal })
    canvas.addEventListener('pointerup', this.up, { signal })
    // The pointerup already handled this tap. A synthetic click could hit the newly opened dialog.
    canvas.addEventListener(
      'touchend',
      (event) => {
        if (event.cancelable) event.preventDefault()
      },
      { signal, passive: false },
    )
    canvas.addEventListener('lostpointercapture', this.up, { signal })
    canvas.addEventListener('pointercancel', this.up, { signal })
    canvas.addEventListener('wheel', this.wheel, { passive: false, signal })
  }
  dispose() {
    this.cleanup.abort()
    this.pointers.clear()
  }
  reset() {
    this.velocity.set(0, 0)
    this.goal.set(0, 0, 1)
    this.wake()
  }
  resize(w: number, h: number) {
    this.width = w
    this.height = h
    this.unit = Math.max(Math.min(w / 29, h / 17.3), w / 42, h / 34)
    this.minZoom = Math.max(cfg.minZoom, w / (this.unit * 48), h / (this.unit * 39))
    this.goal.z = Math.max(this.minZoom, this.goal.z)
    this.view.z = Math.max(this.minZoom, this.view.z)
    this.wake()
  }
  private constrain() {
    this.goal.x = MathUtils.clamp(this.goal.x, -cfg.maxPanX, cfg.maxPanX)
    this.goal.y = MathUtils.clamp(this.goal.y, -cfg.maxPanY, cfg.maxPanY)
    this.wake()
  }
  private down = (e: PointerEvent) => {
    if (this.blocked || e.button !== 0) return
    if (this.pointers.size >= 2) return
    this.pinched = this.pointers.size > 0
    this.velocity.set(0, 0)
    this.sampleTime = e.timeStamp
    this.canvas.setPointerCapture(e.pointerId)
    this.pointers.set(e.pointerId, new Vector2(e.clientX, e.clientY))
    this.start.set(e.clientX, e.clientY)
    this.dragged = this.pointers.size > 1
  }
  private up = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId)
    if (!p) return
    this.pointers.delete(e.pointerId)
    if (this.pinched || e.type !== 'pointerup' || e.timeStamp - this.sampleTime > 85) this.velocity.set(0, 0)
    if (!this.pointers.size) this.wake()
    if (
      e.type === 'pointerup' &&
      !this.dragged &&
      Math.hypot(e.clientX - this.start.x, e.clientY - this.start.y) < cfg.dragThreshold
    )
      this.onTap?.(p)
  }
  private move = (e: PointerEvent) => {
    const prev = this.pointers.get(e.pointerId)
    if (!prev) return
    const next = new Vector2(e.clientX, e.clientY)
    if (!this.dragged && this.start.distanceTo(next) < cfg.dragThreshold) return
    this.dragged = true
    const other = [...this.pointers.values()].find((p) => p !== prev)
    const dx = (next.x - prev.x) / (other ? 2 : 1),
      dy = (next.y - prev.y) / (other ? 2 : 1)
    if (other) {
      const ratio = Math.max(2, next.distanceTo(other)) / Math.max(2, prev.distanceTo(other))
      this.zoom(ratio, (other.x + prev.x) / 2, (other.y + prev.y) / 2)
    }
    const elapsed = Math.max(8, e.timeStamp - this.sampleTime)
    if (!this.pinched) {
      const k = -1000 / (elapsed * this.unit * this.goal.z)
      this.velocity.x = 0.45 * this.velocity.x + 0.55 * dx * k
      this.velocity.y = 0.45 * this.velocity.y + 0.55 * dy * k
      this.velocity.clampLength(0, 12)
    }
    this.sampleTime = e.timeStamp
    this.goal.x -= dx / (this.unit * this.goal.z)
    this.goal.y -= dy / (this.unit * this.goal.z)
    prev.copy(next)
    this.constrain()
  }
  private zoom(factor: number, x: number, y: number) {
    const z = MathUtils.clamp(this.goal.z * factor, this.minZoom, cfg.maxZoom)
    const d = (1 / this.goal.z - 1 / z) / this.unit
    this.goal.x += (x - this.width / 2) * d
    this.goal.y += (y - this.height / 2) * d
    this.goal.z = z
  }
  private wheel = (e: WheelEvent) => {
    if (this.blocked) return
    this.velocity.set(0, 0)
    e.preventDefault()
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    this.zoom(Math.exp(-delta * 0.00132), e.clientX, e.clientY)
    this.constrain()
  }

  update(dt: number) {
    const v = this.view,
      cam = this.camera
    if (this.pointers.size === 0 && this.velocity.lengthSq() > 0.001) {
      const fade = Math.exp(-10 * dt)
      this.goal.x += (this.velocity.x * (1 - fade)) / 10
      this.goal.y += (this.velocity.y * (1 - fade)) / 10
      this.velocity.multiplyScalar(fade)
      this.constrain()
    }
    v.lerp(this.goal, 1 - Math.exp(-dt * (this.pointers.size ? 26 : 17)))
    const moving = v.distanceToSquared(this.goal) > 0.0000003
    if (!moving) v.copy(this.goal)
    const c = Math.cos(cfg.yaw),
      s = Math.sin(cfg.yaw),
      e = cfg.elevation
    const h = v.y / Math.sin(e)
    const x = cfg.center.x + v.x * c + h * s,
      z = cfg.center.z - v.x * s + h * c
    cam.position.set(x + s * Math.cos(e) * 75, Math.sin(e) * 75, z + c * Math.cos(e) * 75)
    cam.lookAt(x, 0, z)
    cam.right = this.width / (2 * this.unit * v.z)
    cam.left = -cam.right
    cam.top = this.height / (2 * this.unit * v.z)
    cam.bottom = -cam.top
    cam.updateProjectionMatrix()
    return moving
  }
}

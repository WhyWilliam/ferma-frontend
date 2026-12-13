import { fields } from '../world/fields'
import type { Session } from '../game/session'
import { animals } from '../world/animals'
import * as T from 'three'
import { ambient } from '../world/ambient'
import { cameraConfig, motionConfig } from '../GAME_CONFIG'
import { FarmCamera } from './camera'
import { makeFarm } from '../world/map'

function release(scene: T.Object3D) {
  const materials = new Set<T.Material>()
  scene.traverse((o) => {
    if (o instanceof T.InstancedMesh) o.dispose()
    if (o instanceof T.Mesh) {
      o.geometry.dispose()
      materials.add(o.material)
    }
  })
  for (const mat of materials) {
    if (mat instanceof T.MeshLambertMaterial) mat.map?.dispose()
    mat.dispose()
  }
}

export function startGame(
  canvas: HTMLCanvasElement,
  session: Session,
  ready: () => void,
  fail: (message: string) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setClearColor(0x9ac44a)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const sky = new T.HemisphereLight(0xfffaff, 0xf2e5e3, 1.65)
  const sun = new T.DirectionalLight(0xfff3db, 2.04)
  sun.position.set(-11, 21, 10)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 0.5, far: 65 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.023
  sun.shadow.bias = -0.00015
  scene.add(sky, sun)
  let instances: Awaited<ReturnType<typeof makeFarm>>['instances'] | undefined
  let crops: ReturnType<typeof fields>
  let wildlife: ReturnType<typeof animals>
  let atmosphere: ReturnType<typeof ambient>
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let economy = motionConfig.reducedQuality || navigator.hardwareConcurrency <= 4
  let seconds = 0,
    lastDraw = 0,
    slow = 0,
    dirty = 3
  let shadowBuffersInUse = false
  let frame = 0,
    stopped = false,
    loaded = false,
    last = 0,
    shown = false
  function invalidate() {
    if (!stopped && !frame && !document.hidden && loaded) frame = requestAnimationFrame(draw)
  }
  const controls = new FarmCamera(canvas, invalidate, (p) => {
    if (!crops) return
    const id = crops.pick(p, controls.camera)
    if (id >= 0) {
      session.pick?.(id)
      return
    }
    const target = atmosphere.tap(p, canvas, controls.camera)
    session.pick?.(target === 'barn' ? 'barn' : null)
  })
  session.blockMap = (blocked) => controls.block(blocked)
  function draw(time: number) {
    frame = 0
    const interval = 1000 / (economy ? motionConfig.economyFps : motionConfig.fps)
    if (!reduced && time - lastDraw < interval - 0.9) {
      invalidate()
      return
    }
    const elapsed = last ? time - last : 0
    lastDraw = Math.max(time - interval * 0.75, Math.min(time, lastDraw + interval))
    const dt = Math.min(0.09, elapsed * 0.001)
    if (!economy && !reduced) {
      slow = elapsed > 29 ? slow + 1 : Math.max(0, slow - 1)
      if (slow > 35) {
        economy = true
        resize()
      }
    }
    const moving = controls.update(dt)
    if (moving) dirty = 2
    last = time
    // Three r180 counts the shadow pass and the next visibility pass as one
    // frame for buffer uploads. Keep the instance order stable across both.
    const baking = renderer.shadowMap.needsUpdate
    if (baking) dirty = 3
    if ((!shadowBuffersInUse && dirty > 0) || baking) {
      instances?.update(controls.camera, baking)
      dirty--
    }
    if (!reduced) seconds += dt
    atmosphere.update(seconds, controls.camera)
    crops.update(Date.now(), controls.camera)
    if (!reduced) wildlife(dt, controls.camera, economy)
    shadowBuffersInUse = baking
    renderer.render(scene, controls.camera)
    if (!shown && dirty === 0) {
      shown = true
      ready()
    }
    if (moving || !reduced || dirty > 0) invalidate()
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    // Use integer drawing-buffer dimensions for identical rasterisation after rotation.
    dirty = 3
    const ratio = Math.min(
      window.devicePixelRatio,
      economy ? 1 : cameraConfig.pixelRatio,
      Math.sqrt(3500000 / (w * h)),
    )
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    controls.resize(w, h)
  }
  const unsubscribe = session.subscribe(invalidate)
  const reducedTick = reduced ? window.setInterval(invalidate, 250) : undefined
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function resume() {
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
    } else invalidate()
  }
  function restore() {
    renderer.shadowMap.needsUpdate = true
    invalidate()
  }
  document.addEventListener('visibilitychange', resume)
  canvas.addEventListener('webglcontextrestored', restore)
  makeFarm()
    .then(({ root: world, instances: groups }) => {
      instances = groups
      if (stopped) {
        release(world)
        return
      }
      wildlife = animals(world)
      atmosphere = ambient(world, reduced)
      crops = fields(world, session, canvas, reduced)
      scene.add(world)
      loaded = true
      restore()
    })
    .catch((error) => {
      console.error(error)
      fail('Не удалось загрузить карту. Обновите страницу.')
    })
  return {
    reset: () => controls.reset(),
    dispose() {
      stopped = true
      cancelAnimationFrame(frame)
      controls.dispose()
      session.blockMap = undefined
      unsubscribe()
      clearInterval(reducedTick)
      observer.disconnect()
      document.removeEventListener('visibilitychange', resume)
      canvas.removeEventListener('webglcontextrestored', restore)
      release(scene)
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}

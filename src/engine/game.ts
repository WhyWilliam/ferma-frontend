import * as T from 'three'
import { cameraConfig } from '../GAME_CONFIG'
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

export function startGame(canvas: HTMLCanvasElement, ready: () => void, fail: (message: string) => void) {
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
  let shadowBuffersInUse = false
  let frame = 0,
    stopped = false,
    loaded = false,
    last = 0,
    shown = false
  function invalidate() {
    if (!stopped && !frame && !document.hidden && loaded) frame = requestAnimationFrame(draw)
  }
  const controls = new FarmCamera(canvas, invalidate)
  function draw(time: number) {
    frame = 0
    const moving = controls.update(Math.min(0.05, (time - last) / 1000))
    last = time
    // Three r180 counts the shadow pass and the next visibility pass as one
    // frame for buffer uploads. Keep the instance order stable across both.
    const baking = renderer.shadowMap.needsUpdate
    if (!shadowBuffersInUse || baking) instances?.update(controls.camera, baking)
    shadowBuffersInUse = baking
    renderer.render(scene, controls.camera)
    if (!shown) {
      shown = true
      ready()
    }
    if (moving) invalidate()
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    // Use integer drawing-buffer dimensions for identical rasterisation after rotation.
    const ratio = Math.min(window.devicePixelRatio, cameraConfig.pixelRatio, Math.sqrt(3500000 / (w * h)))
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    controls.resize(w, h)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function resume() {
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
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
      observer.disconnect()
      document.removeEventListener('visibilitychange', resume)
      canvas.removeEventListener('webglcontextrestored', restore)
      release(scene)
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}

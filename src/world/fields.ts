import * as T from 'three'
import { beds, balance } from '../GAME_CONFIG'
import { growth } from '../game/systems'
import type { Session } from '../game/session'
import { Model, clearShapes } from './model'

const smooth = T.MathUtils.smoothstep
export function fields(world: T.Group, session: Session, canvas: HTMLCanvasElement, reduced: boolean) {
  const barn = world.getObjectByName('barn')!
  const plots = world.getObjectByName('plot') as T.InstancedMesh
  const wheat = world.getObjectByName('wheat') as T.InstancedMesh
  const [sprout, young, ripen] = balance.stages
  const seed = new Model(),
    leaf = new Model()
  seed.ball('#fec762', 0, 0, 0, 0.066, 0.044, 0.094, 0.36)
  for (const s of [-1, 1])
    leaf.ball(s < 0 ? '#62b729' : '#a6da35', s * 0.06, 0.102, 0, 0.048, 0.155, 0.052, -0.53 * s)
  const seedGeo = seed.finish(),
    leafGeo = leaf.finish()
  clearShapes()
  const plantMat = new T.MeshLambertMaterial({ vertexColors: true })
  const transform = new T.Object3D()
  function shoots(g: T.BufferGeometry, x: number, z: number) {
    const group = new T.InstancedMesh(g, plantMat, 20)
    group.position.set(x, 0.265, z)
    for (let i = 0; i < 20; i++) {
      transform.position.set((Math.floor(i / 4) - 2) * 0.355, 0, ((i % 4) - 1.5) * 0.332)
      transform.rotation.y = i * 4.86
      transform.updateMatrix()
      group.setMatrixAt(i, transform.matrix)
    }
    world.add(group)
    return group
  }
  const vegetables = ['lettuce', 'pumpkin'].map((name) => world.getObjectByName(name) as T.InstancedMesh)
  const original = vegetables.map((o) => o.instanceMatrix.clone())
  const base = new T.Matrix4(),
    mat = new T.Matrix4()
  const readyColor = new T.Color(1, 1, 1),
    green = new T.Color(0.14, 0.86, 0.37)
  const color = new T.Color()
  const baseMatrices = Array.from({ length: wheat.count }, (_, i) => {
    const matrix = new T.Matrix4()
    wheat.getMatrixAt(i, matrix)
    return matrix
  })
  const markers = beds.map(({ x, z, initial }, id) => {
    const index = initial === 'lettuce' ? 0 : initial === 'pumpkin' ? 1 : -1
    const start = beds.slice(0, id).filter((b) => b.initial === initial).length * 6
    return {
      seed: shoots(seedGeo, x, z),
      leaf: shoots(leafGeo, x, z),
      index,
      start,
      position: new T.Vector3(x, 0.23, z),
      screen: new T.Vector3(),
      height: 0,
      last: -2,
      cut: -1,
      element: null as HTMLElement | null,
      mode: '',
      px: -1,
      py: -1,
    }
  })
  const ray = new T.Raycaster(),
    ndc = new T.Vector2()
  const bounds = new T.Box3(),
    point = new T.Vector3()
  const white = new T.Color('white'),
    selected = new T.Color(1.7, 1.8, 1.2)
  let selection = -2
  function update(now: number, camera: T.OrthographicCamera) {
    const state = session.get()
    const width = canvas.clientWidth,
      height = canvas.clientHeight,
      scale = width / (2 * camera.right)
    // At phone scale reserve the full timer for the selected or most recent planting.
    let focus = session.selected ?? -1
    if (focus < 0 && scale < 36) {
      let newest = 0
      for (let id = 0; id < beds.length; id++) {
        const start = state.planted[id]
        if (start && start > newest && growth(start, now) < 1) {
          newest = start
          focus = id
        }
      }
    }
    const focusPoint = focus >= 0 ? point.copy(markers[focus].position).project(camera) : null
    const focusX = focusPoint ? ((1 + focusPoint.x) * width) / 2 : 0
    const focusY = focusPoint ? ((1 - focusPoint.y) * height) / 2 : 0
    point.copy(barn.position)
    point.y += 1.2
    point.z += 2.05
    point.project(camera)
    session.barnPoint.x = ((1 + point.x) * width) / 2
    session.barnPoint.y = ((1 - point.y) * height) / 2
    let changed = false
    if (selection !== (session.selected ?? -1)) {
      selection = session.selected ?? -1
      for (let i = 0; i < beds.length; i++) plots.setColorAt(i, i === selection ? selected : white)
      plots.instanceColor!.needsUpdate = true
    }
    for (let id = 0; id < markers.length; id++) {
      const m = markers[id],
        start = state.planted[id],
        p = growth(start, now)
      if (p < 0 && m.last === 1 && !reduced) m.cut = now
      const cutting = p < 0 && m.cut >= 0 && now - m.cut < 390
      const intro = reduced || start === null || p > 0.1 ? 1 : smooth(now - start, 0, 380)
      const scaleY = cutting
        ? 1 - smooth(now - m.cut, 0, 390)
        : p < 0
          ? 0
          : 0.12 * smooth(p, sprout, young) +
            0.67 * smooth(p, young - 0.04, ripen + 0.02) +
            0.21 * smooth(p, ripen, 1)
      if (p !== m.last || cutting || m.cut >= 0) {
        m.last = p
        if (!cutting) m.cut = -1
        m.height = scaleY
        const seeds = p < 0 ? 0 : intro * (1 - smooth(p, sprout, sprout + 0.08))
        const sprouts = p < 0 ? 0 : smooth(p, sprout - 0.025, sprout + 0.09) * (1 - smooth(p, young, ripen))
        m.seed.visible = seeds > 0.001
        m.seed.scale.setScalar(Math.max(0.001, seeds))
        m.seed.position.y = 0.265 + 0.29 * (1 - intro)
        m.leaf.visible = sprouts > 0.001
        m.leaf.scale.setScalar(Math.max(0.001, sprouts))
        if (m.index >= 0) {
          const veg = vegetables[m.index]
          const size = state.cleared[id] ? Math.max(0.0001, 1 - intro) : 1
          for (let j = m.start; j < m.start + 6; j++) {
            mat.fromArray(original[m.index].array, j * 16).scale(point.setScalar(size))
            veg.setMatrixAt(j, mat)
          }
          veg.instanceMatrix.needsUpdate = true
        }
        changed = true
      }
      const el = (m.element ??= document.getElementById('bed-' + id))
      if (!el) continue
      const v = m.screen.copy(m.position).project(camera)
      const px = ((1 + v.x) * width) / 2,
        py = ((1 - v.y) * height) / 2
      // Keep indicator baselines aligned with isometric rows even during growth.
      const detail = scale > 45 || id === focus
      const lift = (scale < 36 ? 0.83 : 0.4 + scaleY * 0.55) * scale + 3
      const crowded =
        focus >= 0 &&
        state.planted[focus] !== null &&
        focus !== id &&
        scale < 36 &&
        Math.abs(px - focusX) < 46 &&
        Math.abs(py - focusY) < 26
      if (el.hidden !== crowded) el.hidden = crowded
      let compact = scale < 22 && id !== session.selected
      if (!detail && !compact && p >= 0 && p < 1) {
        for (let other = 0; other < markers.length; other++) {
          if (other === id || state.planted[other] === null) continue
          const v = markers[other].screen.copy(markers[other].position).project(camera)
          const gapX = Math.abs(px - ((1 + v.x) * width) / 2),
            gapY = Math.abs(py - ((1 - v.y) * height) / 2)
          if (
            gapY < 24 &&
            (gapX < 37 ||
              (gapX < 55 && other < id && markers[other].mode === 'short' && markers[other].last < 1))
          )
            compact = true
        }
      }
      if (px === m.px && py - lift === m.py && m.mode === (detail ? 'full' : compact ? 'tiny' : 'short'))
        continue
      m.px = px
      m.py = py - lift
      el.style.transform = 'translate3d(' + Math.round(px) + 'px,' + Math.round(py - lift) + 'px,0)'
      const mode = detail ? 'full' : compact ? 'tiny' : 'short'
      m.mode = mode
      if (el.dataset.mode !== mode) el.dataset.mode = mode
      if (el.dataset.x !== String(Math.round(px))) el.dataset.x = String(Math.round(px))
      if (el.dataset.y !== String(Math.round(py))) el.dataset.y = String(Math.round(py))
    }
    // Compact the draw buffer to omit empty beds without changing their stable ids.
    if (changed) {
      let count = 0
      for (let id = 0; id < markers.length; id++) {
        const { height: h, last } = markers[id]
        if (h < 0.002) continue
        color.copy(green).lerp(readyColor, last < 0 ? 1 : smooth(last, ripen - 0.035, 1))
        for (let j = 0; j < 20; j++) {
          base.copy(baseMatrices[id * 20 + j])
          base.scale(point.set(Math.min(1, h * 2), h, Math.min(1, h * 2)))
          wheat.setMatrixAt(count, base)
          wheat.setColorAt(count++, color)
        }
      }
      wheat.count = count
      wheat.instanceMatrix.needsUpdate = true
      if (wheat.instanceColor) wheat.instanceColor.needsUpdate = true
    }
  }
  function pick(p: T.Vector2, camera: T.Camera) {
    // Tall wheat from the next row can occlude a bed's centre in the isometric view.
    // Honour direct taps on the soil centre before checking elevated pins and meshes.
    for (const [id, m] of markers.entries()) {
      const v = point.copy(m.position).project(camera)
      if (
        Math.hypot(p.x - ((1 + v.x) * canvas.clientWidth) / 2, p.y - ((1 - v.y) * canvas.clientHeight) / 2) <
        9
      )
        return id
    }
    ndc.set((2 * p.x) / canvas.clientWidth - 1, 1 - (2 * p.y) / canvas.clientHeight)
    ray.setFromCamera(ndc, camera)
    let nearest = Infinity,
      hit = -1
    for (let id = 0; id < beds.length; id++) {
      const { x, z } = beds[id]
      bounds.min.set(x - 0.995, 0.03, z - 0.78)
      bounds.max.set(x + 0.995, 0.28 + markers[id].height * 0.78, z + 0.78)
      if (ray.ray.intersectBox(bounds, point)) {
        const d = point.distanceToSquared(ray.ray.origin)
        if (d < nearest) {
          hit = id
          nearest = d
        }
      }
    }
    for (let i = 0; i < markers.length; i++) {
      const rect = markers[i].element?.firstElementChild?.getBoundingClientRect()
      if (rect && p.x >= rect.left && p.x <= rect.right && p.y >= rect.top && p.y <= rect.bottom) return i
    }
    return hit
  }
  return { update, pick }
}

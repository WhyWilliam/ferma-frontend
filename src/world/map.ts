import { beds } from '../GAME_CONFIG'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clearShapes, Model, pi, random } from './model'
import { InstanceView } from './instances'
import { Ground, shore, water } from './terrain'
import * as flora from './foliage'
import * as prop from './props'

export async function makeFarm() {
  const instances = new InstanceView()
  const root = new T.Group(),
    ground = new Ground(),
    r = random(7634)
  const mat = new T.MeshLambertMaterial({ vertexColors: true })
  const loader = new GLTFLoader()
  const buildings = [
    ['barn', -5.48, -2.16, 0, 1],
    ['cottage', 0.64, -6.11, 0, 1],
    ['well', -0.25, -0.2, 0.19, 0.86],
    ['cow', 6.36, -0.69, -0.21, 1.14],
  ] as const
  await Promise.all(
    buildings.map(async ([name, x, z, rot, scale]) => {
      const glb = await loader.loadAsync(import.meta.env.BASE_URL + 'models/' + name + '.glb?rig=2')
      const obj = glb.scene
      obj.name = name
      obj.position.set(x, 0, z)
      obj.rotation.y = rot
      obj.scale.setScalar(scale)
      obj.traverse((m) => {
        if (m instanceof T.Mesh) {
          m.material.dispose()
          m.material = mat
          m.castShadow = name !== 'cow' && !m.name.endsWith('Door')
          m.receiveShadow = true
        }
      })
      root.add(obj)
    }),
  )
  ground.shadow(-5.48, -2.16, 3.55, 3.65)
  ground.shadow(0.64, -6.11, 3.46, 3.1)
  ground.shadow(-0.25, -0.2, 1.23)

  const ripple = new Model()
  ripple.ball('#abf6e8', 0, 0.061, 0, 0.19, 0.008, 0.024, 0, 6)
  const mill = prop.windmill()
  const hub = new T.Group()
  hub.position.set(-10.29, 0, 2.88)
  hub.rotation.y = 0.41
  const rotor = new T.Mesh(mill.rotor, mat)
  rotor.name = 'rotor'
  rotor.position.set(0, 2.946, 1.5)
  hub.add(rotor)
  root.add(hub)
  const templates: Record<string, T.BufferGeometry> = {
    bush: flora.bush(),
    grass: flora.tuft(),
    sunflower: flora.sunflower(),
    wheat: flora.wheat(),
    lettuce: flora.vegetable(false),
    pumpkin: flora.vegetable(true),
    fence: prop.plank(),
    post: prop.fencePost(),
    hay: prop.hay(),
    barrel: prop.barrel(),
    plot: prop.field(),
    reeds: prop.cattail(),
    duck: prop.duck(),
    lily: prop.lily(),
    ripple: ripple.finish(),
    cart: prop.cart(),
    mill: mill.base,
  }
  for (let i = 0; i < 5; i++) templates['tree' + i] = flora.tree(i)
  for (let i = 0; i < 3; i++) {
    templates['flower' + i] = flora.flowers(i)
    templates['rock' + i] = prop.stones(i)
  }
  clearShapes()
  const batches = new Map<string, T.Matrix4[]>()
  const transform = new T.Object3D()
  function place(id: string, x: number, z: number, s = 1, yaw = 0, y = 0, height = s, depth = s) {
    transform.position.set(x, y, z)
    transform.scale.set(s, height, depth)
    transform.rotation.y = yaw
    transform.updateMatrix()
    if (!batches.has(id)) batches.set(id, [])
    batches.get(id)!.push(transform.matrix.clone())
  }
  function bush(x: number, z: number, s = 1) {
    place('bush', x, z, s, r() * 6)
    ground.shadow(x, z, 0.92 * s)
  }
  function flower(x: number, z: number, s = 1) {
    const type = Math.floor(r() * 3),
      rot = r() * 6
    if (Math.hypot(x + 0.25, z + 0.2) > 0.98) place('flower' + type, x, z, s, rot)
  }
  function tree(x: number, z: number, kind: number, s: number) {
    place('tree' + kind, x, z, s, r() * 6)
    ground.shadow(x, z, 1.82 * s)
    if (r() < 0.73) bush(x + 0.71 * s, z + 0.37 * s, s * 0.84)
    if (r() < 0.47) flower(x - 0.58 * s, z + 0.63 * s, s)
  }
  function fence(x: number, z: number, x2: number, z2: number, gap = -1) {
    const len = Math.hypot(x2 - x, z2 - z),
      n = Math.ceil(len / 1.49)
    const dx = (x2 - x) / n,
      dz = (z2 - z) / n
    for (let i = 0; i <= n; i++) {
      const a = x + i * dx,
        b = z + i * dz
      place('post', a, b)
      ground.shadow(a, b, 0.28)
      if (i !== gap && i < n)
        place('fence', a + dx * 0.5, b + dz * 0.5, len / n, -Math.atan2(dz, dx), 0, 1, 1)
    }
  }

  // Farmyard, orchard and open paddock.
  place('mill', -10.29, 2.88, 1, 0.41)
  ground.shadow(-10.29, 2.88, 1.76)
  for (const [x, z] of [
    [-8.74, -2.63],
    [-8.75, -1.62],
    [-7.73, -1.79],
    [-8.73, -2.17],
    [-3.14, -3.22],
    [4.62, -2.45],
    [5.49, -2.5],
    [8.49, 0.47],
  ]) {
    const h = z === -2.17 ? 0.796 : 0
    place('hay', x, z, 1, 0.22, h)
    ground.shadow(x, z, 0.86)
  }
  for (const [x, z] of [
    [-7.38, -0.16],
    [-6.94, 0.04],
    [-3.42, -0.19],
    [2.67, -4.32],
    [0.62, 0.24],
  ]) {
    place('barrel', x, z)
    ground.shadow(x, z, 0.49)
  }
  place('cart', -6.02, 2.52, 1.14, -0.24)
  ground.shadow(-6.02, 2.52, 0.98, 1.27)
  fence(3.92, -3.34, 9.37, -3.34)
  fence(9.37, -3.34, 9.37, 1.08)
  fence(3.92, -3.34, 3.92, 1.08, 2)
  fence(3.92, 1.08, 9.37, 1.08)
  fence(-1.41, -3.24, -0.14, -3.24)
  fence(1.38, -3.24, 2.92, -3.24)
  fence(-1.5, -8.56, 3.32, -8.56)
  fence(3.32, -8.56, 3.32, -5.82)
  fence(-10.18, -4.96, -10.18, -0.21)
  fence(-10.18, -4.96, -4.38, -4.96)
  fence(-9.59, 6.91, -5.23, 6.91)
  fence(-5.23, 3.56, -5.23, 6.91)
  fence(-3.57, 6.91, -1.28, 6.91)
  fence(0.14, 6.91, 2.51, 6.91)
  fence(-9.07, 1.86, -6.99, 1.86)
  for (const [x, z] of [
    [-7.64, 3.09],
    [-8.86, 5.76],
    [-6.36, 5.33],
    [8.44, -2.47],
    [-8.38, -3.69],
    [2.93, -7.95],
    [-1.28, -7.8],
  ]) {
    tree(x, z, 0, 0.84 + r() * 0.115)
  }
  for (const [x, z] of [
    [-1.11, -4.24],
    [2.13, -4.18],
    [-7.38, -0.92],
    [-3.43, -1.17],
    [0.36, -0.82],
    [9.46, 0.92],
    [9.54, -3.13],
    [-5.58, 6.38],
    [4.06, 1.06],
    [-9.83, 2.23],
  ]) {
    bush(x, z, 0.87)
    flower(x + 0.41, z + 0.36, 1.23)
    flower(x - 0.38, z + 0.49)
  }
  for (let i = 0; i < 8; i++) {
    place('sunflower', -9.83, 0.083 - i * 0.479, 1 + r() * 0.29, r() * 1.5)
    place('sunflower', -3.63 + i * 0.434, 1.888, 0.86 + r() * 0.248, r() * 1.43)
    place('sunflower', 4.34 + i * 0.49, -3.55, 1 + r() * 0.24, r() * 1.64)
  }
  for (let i = 0; i < 15; i++) {
    flower(-3.54 + i * 0.42, 7.079, 0.73)
    flower(-1.5 + i * 0.309, -3.623, 0.77)
  }

  const sheaves = new T.InstancedMesh(templates.wheat, mat, 20 * beds.length)
  sheaves.name = 'wheat'
  sheaves.receiveShadow = true
  sheaves.frustumCulled = false
  root.add(sheaves)
  const extra = random(179)
  beds.forEach(({ x, z, initial }, id) => {
    place('plot', x, z)
    ground.shadow(x, z, 1.67, 1.29)
    // Keep the landscape seed and the original ornamental vegetables.
    if (initial === 'lettuce' || initial === 'pumpkin') {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++)
          place(
            initial,
            x + ((i - 1) * 1.78) / 3,
            z + ((j - 0.5) * 1.37) / 2,
            0.93 + r() * 0.14,
            r() * 6,
            0.22,
          )
    }
    const rng = initial === 'wheat' ? r : extra
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        transform.position.set(x + ((i - 2) * 1.78) / 5, 0.22, z + ((j - 1.5) * 1.37) / 4)
        transform.scale.setScalar(0.93 + rng() * 0.14)
        transform.rotation.y = rng() * 6
        transform.updateMatrix()
        sheaves.setMatrixAt(id * 20 + i * 4 + j, transform.matrix)
      }
  })

  // Water plants and stones follow the same contour as the surface.
  for (let i = 0; i < 61; i++) {
    const a = (pi * 2 * i) / 61
    const [x, z] = shore(a, 1.035)
    if (r() < 0.63) place('rock' + (i % 3), x, z, 0.52 + r() * 0.99, r() * 6)
    if (i % 8 === 1) place('reeds', ...shore(a, 0.957), 0.9 + r() * 0.47, r() * 6)
    if (i % 5 === 1) {
      bush(...shore(a, 1.15), 0.62 + r() * 0.56)
      flower(...shore(a + 0.082, 1.148))
    }
    if (i % 10 === 3) place('lily', ...shore(a, 0.764), 0.78 + r() * 0.5)
    place('ripple', ...shore(a, 0.17 + r() * 0.74), 0.38 + r() * 0.97, 0.59)
  }
  place('duck', 8, 5.43, 1.18, -0.94)
  place('duck', 8.89, 5.61, 0.84, -1.01)
  place('duck', 9.43, 5.75, 0.71, -0.79)

  // Keep two clear meadows near the yard for later building.
  function reserved(x: number, z: number) {
    return (
      (x > -11.91 && x < 10.22 && z > -9.51 && z < 7.91) ||
      (x > 3.32 && x < 13.44 && z > 1.31 && z < 10.28) ||
      (x > -3.39 && x < 2.12 && z > 7.93 && z < 12.5) ||
      (x > 4.18 && x < 10.59 && z > -11.61 && z < -5.1)
    )
  }
  for (let i = 0; i < 46; i++) {
    for (let j = 0; j < 46; j++) {
      const x = (i - 23 + r() * 0.78) * 2.12,
        z = (j - 23 + r() * 0.78) * 2.12
      if (Math.hypot(x, z) > 34 || reserved(x, z) || ground.onPath(x, z, 1.36) || r() < 0.21) continue
      const k = r()
      tree(x, z, k < 0.44 ? 1 : k < 0.71 ? 3 : k < 0.94 ? 2 : 4, 0.64 + r() * 0.61)
      if (r() < 0.34) place('rock' + (j % 3), x - 0.82, z + 0.4, r() * 1.52 + 0.49, r() * 6)
    }
  }
  for (let i = 0; i < 3400; i++) {
    const x = r() * 38 - 19,
      z = r() * 38 - 19
    if (
      Math.hypot(x + 0.25, z + 0.2) < 0.83 ||
      ground.onPath(x, z, 0.725) ||
      ((x - 8.55) / 4.59) ** 2 + ((z - 6) / 3.3) ** 2 < 1.17
    )
      continue
    if (x > -3.7 && x < 2.57 && z > 1.81 && z < 6.85) continue
    if (i % 11 === 0) flower(x, z, 0.56 + r() * 0.56)
    else place('grass', x, z, 0.44 + r() * 0.6, r() * 6)
  }
  // Outer trees keep the forest continuous at the most distant allowed zoom.
  for (let i = -25; i <= 25; i++)
    for (let j = -25; j <= 25; j++) {
      const x = (i + r() * 0.72) * 2.12,
        z = (j + r() * 0.72) * 2.12
      if (Math.hypot(x, z) < 34 || Math.hypot(x, z) > 54 || r() < 0.23 || ground.onPath(x, z, 1.31)) continue
      tree(x, z, r() < 0.55 ? 1 : r() < 0.64 ? 3 : 2, 0.77 + r() * 0.58)
    }
  const lake = water()
  lake.name = 'lake'
  root.add(ground.mesh(), lake)
  for (const [id, items] of batches) {
    const mesh = new T.InstancedMesh(templates[id], mat, items.length)
    mesh.name = id
    mesh.castShadow = !['grass', 'ripple', 'reeds', 'lily', 'duck', 'lettuce', 'pumpkin'].includes(id)
    mesh.receiveShadow = true
    items.forEach((m, i) => mesh.setMatrixAt(i, m))
    mesh.computeBoundingSphere()
    instances.track(mesh, items)
    root.add(mesh)
  }
  return { root, instances }
}

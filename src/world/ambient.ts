import * as T from 'three'
import { motionConfig } from '../GAME_CONFIG'

// Geometry is authored in body space. Move the origin without changing the bind pose.
export function pivot(root: T.Object3D, id: string, x: number, y: number, z: number) {
  const part = root.getObjectByName(id) as T.Mesh
  part.geometry.translate(-x, -y, -z)
  part.position.set(x, y, z)
  return part
}

export function ambient(root: T.Group, reduced: boolean) {
  const clock = { value: 0 },
    gust = { value: 0 }
  const rotor = root.getObjectByName('rotor')!
  const lake = root.getObjectByName('lake') as T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>
  lake.material.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = clock
    shader.vertexShader =
      'uniform float seconds;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      vec3 transformed=position;
      float wave=sin(dot(position.xz,vec2(2.4,3.8))+seconds*1.6);
      float rim=smoothstep(.35,.8,color.r);
      transformed.y+=wave*.012;
      transformed.xz+=(position.xz-vec2(8.52,5.97))*rim*.007*wave;
      vColor.rgb*=1.+.045*wave;
    `,
      )
  }
  const plants = (
    root.getObjectByName('grass') as T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>
  ).material.clone() as T.MeshLambertMaterial
  const glints = plants.clone()
  for (const obj of root.children) {
    if (!(obj instanceof T.InstancedMesh)) continue
    if (obj.name === 'ripple') obj.material = glints
    if (!/^(tree|grass|bush|flower|sunflower|wheat|lettuce|pumpkin|reeds)/.test(obj.name)) continue
    obj.material = plants
    const weight = obj.name.startsWith('tree')
      ? 0.021
      : obj.name === 'wheat'
        ? 0.126
        : obj.name === 'grass'
          ? 0.19
          : 0.076
    const h = obj.geometry.getAttribute('position')
    const bend = new Float32Array(h.count)
    for (let i = 0; i < h.count; i++) bend[i] = Math.max(0, h.getY(i)) * weight
    obj.geometry.setAttribute('bend', new T.BufferAttribute(bend, 1))
  }
  for (const mat of [plants, glints]) {
    mat.customProgramCacheKey = () => (mat === plants ? 'wind' : 'water')
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.seconds = clock
      shader.uniforms.gust = gust
      const code =
        mat === plants
          ? `
        float variation=fract(dot(p,vec2(4.79,7.23)));
        float push=sin(seconds*2.15-p.x*1.32-p.y*.86);
        float flutter=sin(seconds*(2.7+variation)+variation*6.28+position.y*1.4);
        vec2 shift=vec2(1.,.34)*bend*gust*(.23+.72*push+.22*flutter);
        transformed.xz+=transpose(mat2(instanceMatrix[0].xz,instanceMatrix[2].xz))*shift;
      `
          : `
        float phase=seconds*1.48+dot(p,vec2(5.,3.));
        transformed.x*=.57+.43*sin(phase);
        transformed.z+=.105*cos(phase*.63);
        transformed.y+=.014*sin(phase);
      `
      shader.vertexShader =
        'uniform float seconds, gust; attribute float bend;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          'vec3 transformed=position; vec2 p=instanceMatrix[3].xz;' + code,
        )
    }
  }
  const smoke = new T.Group()
  smoke.position.set(1.61, 4.04, -6.9)
  smoke.visible = !reduced
  root.add(smoke)
  const geo = new T.SphereGeometry(1, 9, 7)
  const puffs = Array.from({ length: 6 }, () => {
    const puff = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color: 0xfff7dc, transparent: true, depthWrite: false, opacity: 0 }),
    )
    smoke.add(puff)
    return puff
  })
  const barn = root.getObjectByName('barn')!,
    home = root.getObjectByName('cottage')!
  const left = pivot(barn, 'leftDoor', -0.91, 0, 2.25),
    right = pivot(barn, 'rightDoor', 0.91, 0, 2.25)
  const house = pivot(home, 'houseDoor', -0.41, 0, 1.76)
  const ray = new T.Raycaster(),
    ndc = new T.Vector2()
  let barnTime = -10,
    houseTime = -10
  const opening = (t: number) => T.MathUtils.smoothstep(t, 0, 0.68) * (1 - T.MathUtils.smoothstep(t, 2, 2.86))
  const chimney = new T.Vector3(1.61, 4.85, -6.9),
    mill = new T.Vector3(-9.7, 3, 4.25)
  const projected = new T.Vector3()
  function visible(point: T.Vector3, cam: T.Camera) {
    projected.copy(point).project(cam)
    return Math.abs(projected.x) < 1.55 && Math.abs(projected.y) < 1.55
  }
  return {
    tap(p: T.Vector2, canvas: HTMLCanvasElement, cam: T.Camera) {
      ndc.set((2 * p.x) / canvas.clientWidth - 1, 1 - (2 * p.y) / canvas.clientHeight)
      ray.setFromCamera(ndc, cam)
      const hit = ray.intersectObjects([barn, home], true)[0]
      if (!hit) return
      let obj: T.Object3D = hit.object
      while (obj.parent !== root && obj.parent) obj = obj.parent
      if (obj === barn && clock.value - barnTime > 2.86) barnTime = clock.value
      if (obj === home && clock.value - houseTime > 2.86) houseTime = clock.value
      return obj.name
    },
    update(t: number, cam: T.Camera) {
      clock.value = t
      gust.value = motionConfig.wind * (0.62 + 0.26 * Math.sin(0.53 * t) + 0.18 * Math.sin(0.91 * t + 0.7))
      if (visible(mill, cam)) rotor.rotation.z = -0.31 * t + 0.083 * Math.sin(t * 0.68)
      left.rotation.y = -1.24 * opening(t - barnTime)
      right.rotation.y = -left.rotation.y
      house.rotation.y = -1.02 * opening(t - houseTime)
      if (reduced || !visible(chimney, cam)) return
      for (let i = 0; i < puffs.length; i++) {
        const a = (t / 4.7 + i / puffs.length) % 1,
          p = puffs[i]
        p.position.set(a * a * 0.92 + 0.08 * Math.sin(5 * a + t) * a, a * 1.95, 0.06 * Math.sin(7 * a + t))
        p.scale.setScalar(0.095 + 0.285 * a)
        p.material.opacity =
          0.29 * Math.sin(Math.PI * a) * (1 - a * 0.57) * (0.75 + 0.25 * Math.sin(t * 0.61))
      }
    },
  }
}

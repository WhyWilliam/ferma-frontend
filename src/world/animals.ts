import * as T from 'three'
import { motionConfig } from '../GAME_CONFIG'
import { pivot } from './ambient'
import { random } from './model'

const { sin, cos, PI } = Math
const ease = T.MathUtils.smoothstep
type State = 'Idle' | 'Walk' | 'Eat' | 'Rest'

// Interior corridor with clearance for the muzzle and tail. Turns pass through
// the open south side, never towards the two bales behind the cow.
export class HerdPath {
  state: State = 'Idle'
  x = 6.36
  z = -0.69
  yaw = -0.21
  pace = 0
  stride = 0
  private age = 0
  private duration = 2.8
  private startX = this.x
  private startZ = this.z
  private startYaw = this.yaw
  private rotation = 0
  private distance = 0
  private turn = 0
  private steps = 0
  private rng = random(537)
  private switchTo(state: State, duration: number) {
    this.state = state
    this.age = 0
    this.duration = duration
  }
  private route() {
    const right = this.x < 6.4
    const targetX = right ? 6.74 + this.rng() * 0.105 : 5.63 + this.rng() * 0.26
    const targetZ = right ? -1.11 + this.rng() * 0.09 : -0.79 + this.rng() * 0.12
    this.startX = this.x
    this.startZ = this.z
    this.startYaw = this.yaw
    const dx = targetX - this.x,
      dz = targetZ - this.z
    this.rotation = Math.atan2(dx, dz) - this.yaw
    this.turn = Math.abs(this.rotation) / 1.23 + 0.46
    this.distance = Math.hypot(dx, dz)
    this.switchTo('Walk', this.turn + this.distance / motionConfig.cowSpeed + 0.64)
  }
  update(dt: number) {
    this.age += dt
    if (this.state === 'Walk') {
      const u = ease(this.age, 0, this.turn)
      const w = ease(this.age, this.turn, this.duration)
      const yaw = this.startYaw + this.rotation * u
      const x = this.startX + this.distance * w * sin(yaw),
        z = this.startZ + this.distance * w * cos(yaw)
      const travel = Math.hypot(x - this.x, z - this.z),
        pivot = Math.abs(yaw - this.yaw) * 0.29
      this.stride += ((travel + pivot) * PI * 2) / 0.69
      this.pace = T.MathUtils.damp(this.pace, Math.min(1, (travel + pivot * 0.52) / (0.36 * dt || 1)), 11, dt)
      this.x = x
      this.z = z
      this.yaw = yaw
      if (this.age >= this.duration)
        this.switchTo(++this.steps % 3 === 0 ? 'Rest' : 'Eat', 4.8 + this.rng() * 3)
    } else {
      this.pace = T.MathUtils.damp(this.pace, 0, 9, dt)
      if (this.age >= this.duration) {
        if (this.state === 'Idle') this.route()
        else this.switchTo('Idle', 2 + this.rng() * 2)
      }
    }
  }
}

function cattle(root: T.Group) {
  const cow = root.getObjectByName('cow')!
  const body = cow.getObjectByName('cowBody')!
  const head = pivot(cow, 'head', 0, 0.91, 0.41)
  const eyes = pivot(cow, 'eyes', 0, 1.254, 1.054)
  const left = pivot(cow, 'earL', -0.31, 1.3, 0.64),
    right = pivot(cow, 'earR', 0.31, 1.3, 0.64)
  for (const part of [eyes, left, right]) {
    part.position.sub(head.position)
    head.add(part)
  }
  const tail = pivot(cow, 'tail', 0, 0.89, -0.67)
  const legs = ['leg00', 'leg01', 'leg20', 'leg21'].map((name, i) => {
    const leg = pivot(cow, name, i < 2 ? -0.255 : 0.255, 0.65, i % 2 ? 0.42 : -0.42)
    cow.add(leg)
    return leg
  })
  const offsets = [0, PI * 0.78, PI, PI * 1.78]
  const path = new HerdPath()
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2.15, 2.95).rotateX(-PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){gl_FragColor=vec4(.17,.08,.04,.39*(1.-smoothstep(.18,1.,dot(v,v))));}',
    }),
  )
  shadow.position.y = 0.016
  cow.add(shadow)
  let eating = 0,
    resting = 0
  return (dt: number, t: number) => {
    path.update(dt)
    cow.userData.state = path.state
    cow.position.set(path.x, 0, path.z)
    cow.rotation.y = path.yaw
    eating = T.MathUtils.damp(eating, path.state === 'Eat' ? 1 : 0, 3.8, dt)
    resting = T.MathUtils.damp(resting, path.state === 'Rest' ? 1 : 0, 2.9, dt)
    body.scale.y = 1 + 0.009 * sin(t * 1.98)
    head.position.y = 0.91 - 0.113 * eating
    head.rotation.x = eating * (1.025 + 0.048 * sin(t * 4.6)) + resting * 0.24 + 0.026 * sin(t * 1.67)
    head.rotation.y = 0.126 * sin(t * 1.13) * cos(t * 0.41)
    head.rotation.z = 0.038 * sin(t * 0.97)
    const blink = Math.pow(Math.max(0, cos(1.37 * t + 2 + 0.41 * sin(t))), 270)
    eyes.scale.y = 1 - 0.96 * Math.max(blink, resting)
    left.rotation.z = 0.33 * Math.pow(Math.max(0, sin(t * 1.65)), 24)
    right.rotation.z = -0.29 * Math.pow(Math.max(0, sin(t * 1.32 + 1)), 28)
    tail.rotation.z = -0.43 + 0.58 * sin(2.6 * t) * (0.64 + 0.36 * sin(0.87 * t))
    for (let i = 0; i < 4; i++) {
      const leg = legs[i],
        phase = path.stride + offsets[i]
      leg.rotation.x = 0.175 * sin(phase) * path.pace
      leg.position.y = 0.65 + 0.068 * Math.max(0, -cos(phase)) * path.pace
    }
  }
}

function flock(root: T.Group) {
  const ducks = root.getObjectByName('duck') as T.InstancedMesh
  ducks.frustumCulled = false
  const transform = new T.Object3D()
  const sizes = [1.18, 0.84, 0.71]
  const startX = [8, 8.89, 9.43],
    startZ = [5.43, 5.61, 5.75],
    startYaw = [-0.94, -1.01, -0.79]
  return (t: number) => {
    for (let i = 0; i < 3; i++) {
      const a = 0.242 * t - i * 0.69
      const dx = -1.52 * cos(a),
        dz = 1.09 * sin(a)
      const blend = ease(t, 0, 4.2)
      transform.position.set(
        T.MathUtils.lerp(startX[i], 8.52 - 1.52 * sin(a), blend),
        0.021 + 0.014 * sin(t * 2.7 + i),
        T.MathUtils.lerp(startZ[i], 5.97 - 1.09 * cos(a), blend),
      )
      transform.rotation.set(
        0.036 * sin(t * 3 + i),
        T.MathUtils.lerp(startYaw[i], Math.atan2(dx, dz), blend),
        0.048 * sin(3.41 * t + 2 * i),
        'YXZ',
      )
      transform.scale.setScalar(sizes[i])
      transform.updateMatrix()
      ducks.setMatrixAt(i, transform.matrix)
    }
    ducks.instanceMatrix.needsUpdate = true
  }
}

export function animals(root: T.Group) {
  const cow = cattle(root),
    ducks = flock(root)
  const point = new T.Vector3()
  let penTime = 0,
    lakeTime = 0,
    penWait = 0,
    lakeWait = 0
  function nearby(camera: T.OrthographicCamera, x: number, z: number, r: number) {
    point.set(x, 0.7, z).project(camera)
    return (
      Math.max(Math.abs(point.x) * camera.right - camera.right, Math.abs(point.y) * camera.top - camera.top) <
      r
    )
  }
  return (dt: number, camera: T.OrthographicCamera, economy: boolean) => {
    const far = camera.right > 16 || economy
    if (nearby(camera, 6.36, -0.8, 3)) {
      penWait += dt
      if (!far || penWait >= 1 / 25) {
        penTime += penWait
        cow(penWait, penTime)
        penWait = 0
      }
    }
    if (nearby(camera, 8.52, 5.97, 2.5)) {
      lakeWait += dt
      if (lakeWait >= (far ? 1 / 18 : 1 / 40)) {
        lakeTime += lakeWait
        ducks(lakeTime)
        lakeWait = 0
      }
    }
  }
}

import * as T from 'three'
import { pi, random } from './model'

type XY = [number, number]
const size = 112
const paths: [number, XY[]][] = [
  [
    1.32,
    [
      [-38, 6],
      [-15, 1],
      [-9, 0.9],
      [-6, 1],
      [-3.4, 0.74],
      [-1.4, 0.94],
      [1.45, 1.04],
      [3.22, 1.66],
      [3.4, 5.3],
      [3, 7.77],
      [4, 10],
      [3, 15],
      [-4, 28],
    ],
  ],
  [
    1.23,
    [
      [-2.8, 0.9],
      [-2.47, -1.7],
      [-2.27, -4],
      [-3.28, -7.2],
      [-2.1, -11],
      [-3.8, -19],
      [-3, -31],
    ],
  ],
  [
    1.11,
    [
      [-2.38, -2.62],
      [0.3, -2.12],
      [1.8, -2.11],
      [3.26, -3],
      [3.9, -4.51],
      [6.3, -5.17],
      [14, -6.7],
      [29, -3],
    ],
  ],
  [
    1.14,
    [
      [1.65, 1.08],
      [1.49, -0.13],
      [1.84, -2.05],
    ],
  ],
  [
    0.88,
    [
      [3.16, 1.65],
      [4.32, 2.1],
      [6.6, 1.96],
      [9.98, 1.43],
      [12.35, 2.2],
      [15.4, 4],
      [26, 5],
    ],
  ],
  [
    1,
    [
      [-4.82, 0.9],
      [-4.48, 3.1],
      [-4.5, 6.6],
      [-3, 7.67],
      [0.8, 7.5],
      [3.2, 7.83],
    ],
  ],
  [
    0.86,
    [
      [-4.5, 6.8],
      [-6.3, 8.35],
      [-9.3, 11],
      [-9.8, 17],
    ],
  ],
  [
    0.98,
    [
      [-11.3, 0.77],
      [-11.4, -3.3],
      [-9.4, -6.9],
      [-6, -7.83],
      [-3.3, -7.5],
    ],
  ],
  [
    1.75,
    [
      [-5.48, -0.68],
      [-5.47, 0.72],
    ],
  ],
  [
    1.16,
    [
      [0.63, -3.97],
      [0.66, -2.26],
    ],
  ],
  [
    0.94,
    [
      [3.18, 7.78],
      [6.38, 9.37],
      [10, 10],
      [14, 9],
      [22, 10],
    ],
  ],
]

export function shore(a: number, scale = 1): XY {
  const r =
    scale * (1 + 0.103 * Math.sin(3 * a + 0.32) + 0.054 * Math.sin(5 * a + 2) + 0.028 * Math.cos(8 * a))
  return [8.52 + 4.04 * Math.cos(a) * r, 5.97 + 2.94 * Math.sin(a) * r]
}

export class Ground {
  canvas = document.createElement('canvas')
  ctx: CanvasRenderingContext2D
  road: XY[] = []
  rand = random(47585)
  constructor() {
    const n = (this.canvas.width = this.canvas.height = 3072)
    const c = (this.ctx = this.canvas.getContext('2d')!)
    c.scale(n / size, n / size)
    c.translate(size / 2, size / 2)
    c.fillStyle = '#83c644'
    c.fillRect(-size / 2, -size / 2, size, size)
    const r = this.rand
    for (let i = 0; i < 1300; i++) {
      const x = r() * 84 - 42,
        z = r() * 84 - 42
      this.glow(x, z, r() * 3.8 + 1, r() * 3 + 1, ['#43792547', '#4caa434a', '#daee3965', '#bdee3565'][i % 4])
    }
    for (let i = 0; i < 27000; i++) {
      const x = r() * 52 - 26,
        z = r() * 52 - 26
      this.dot(x, z, 0.035 + r() ** 4 * 0.25, 0.02 + r() * 0.08, i % 2 ? '#ffff7b2c' : '#30792b20')
    }
    for (const [w, arr] of paths) {
      const curve = new T.CatmullRomCurve3(arr.map(([x, z]) => new T.Vector3(x, 0, z)))
      const pts = curve.getSpacedPoints(Math.ceil(curve.getLength() * 6))
      c.beginPath()
      for (const { x, z } of pts) {
        c.lineTo(x, z)
        this.road.push([x, z])
      }
      c.lineCap = c.lineJoin = 'round'
      for (const [extra, hue] of [
        [0.56, '#acb53666'],
        [0.26, '#d7b743a1'],
        [0.08, '#eeb75c'],
        [0, '#f9ca76'],
      ] as const) {
        c.lineWidth = w + extra
        c.strokeStyle = hue
        c.stroke()
      }
      for (const { x, z } of pts) {
        for (let i = 0; i < 13; i++) {
          const a = r() * pi * 2,
            rad = r() * w * 0.58
          this.dot(
            x + rad * Math.sin(a),
            z + rad * Math.cos(a),
            r() * 0.115 + 0.02,
            r() * 0.065 + 0.014,
            ['#d38b4345', '#ffeaa351', '#f7c470'][i % 3],
          )
        }
      }
    }
    this.shoreline(1.12, '#ada543')
    this.shoreline(1.07, '#eec576')
    this.glow(6.6, -1.16, 4, 3.05, '#c89e4fe6')
    this.glow(-0.52, 4.27, 5, 4, '#e0ad46cc')
  }
  shoreline(scale: number, hue: string) {
    const c = this.ctx
    c.fillStyle = hue
    c.beginPath()
    for (let i = 0; i < 100; i++) c.lineTo(...shore((i / 100) * 2 * pi, scale))
    c.fill()
  }
  dot(x: number, z: number, w: number, h: number, hue: string) {
    const c = this.ctx
    c.fillStyle = hue
    c.beginPath()
    c.ellipse(x, z, w, h, 0, 0, pi * 2)
    c.fill()
  }
  glow(x: number, z: number, w: number, h: number, hue: string) {
    const c = this.ctx
    c.save()
    c.translate(x, z)
    c.scale(w, h)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, hue)
    g.addColorStop(0.48, hue)
    g.addColorStop(1, hue.slice(0, 7) + '00')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  shadow(x: number, z: number, w: number, h = w) {
    this.glow(x, z, w, h, '#44261867')
  }
  onPath(x: number, z: number, margin = 0.82) {
    return this.road.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < margin ** 2)
  }
  mesh() {
    const map = new T.CanvasTexture(this.canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const mesh = new T.Mesh(
      new T.PlaneGeometry(size, size).rotateX(-pi / 2),
      new T.MeshLambertMaterial({ map }),
    )
    mesh.receiveShadow = true
    return mesh
  }
}

export function water() {
  const p: number[] = [],
    colors: number[] = [],
    idx: number[] = []
  const n = 96
  for (const [radius, hue] of [
    [0.001, '#219abb'],
    [0.45, '#20aac6'],
    [0.75, '#2cbecb'],
    [0.91, '#52d9d3'],
    [0.981, '#93e4cc'],
    [1, '#daffda'],
  ] as const) {
    const first = p.length / 3
    for (let i = 0; i < n; i++) {
      const [x, z] = shore((i / n) * pi * 2, radius)
      p.push(x, 0.033, z)
      colors.push(...new T.Color(hue).toArray())
      const a = i + first,
        b = ((i + 1) % n) + first
      if (first) idx.push(a, b - n, b, a, a - n, b - n)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const lake = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  lake.receiveShadow = true
  return lake
}

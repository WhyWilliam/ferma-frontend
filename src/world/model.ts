import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const pi = Math.PI
export type Point = [number, number, number]
type Paint = string | T.Color
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}

const shapes = new Map<string, T.BufferGeometry>()
function cached(key: string, create: () => T.BufferGeometry) {
  if (!shapes.has(key)) shapes.set(key, create())
  return shapes.get(key)!
}
export function clearShapes() {
  for (const g of shapes.values()) g.dispose()
  shapes.clear()
}

// Bake local transforms and per-vertex tints into one indexed mesh per template.
export class Model {
  parts: Record<string, Model> = {}
  part(id: string) {
    return (this.parts[id] ??= new Model())
  }
  pos: number[] = []
  norm: number[] = []
  col: number[] = []
  ids: number[] = []
  add(
    g: T.BufferGeometry,
    c: Paint,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
    rx = 0,
    ry = 0,
    rz = 0,
    gradient = 0,
  ) {
    const base = this.pos.length / 3,
      p = g.getAttribute('position'),
      n = g.getAttribute('normal')
    const color = new T.Color(c),
      v = new T.Vector3(),
      a = new T.Vector3()
    const q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
        .set(p.getX(i) * w, p.getY(i) * h, p.getZ(i) * d)
        .applyQuaternion(q)
      a.set(n.getX(i) / w, n.getY(i) / h, n.getZ(i) / d)
        .applyQuaternion(q)
        .normalize()
      this.pos.push(v.x + x, v.y + y, v.z + z)
      this.norm.push(a.x, a.y, a.z)
      const k = 1 + gradient * p.getY(i)
      this.col.push(color.r * k, color.g * k, color.b * k)
    }
    const idx = g.index
    for (let i = 0; i < (idx?.count ?? p.count); i++) this.ids.push(base + (idx ? idx.getX(i) : i))
  }
  box(
    c: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    r = 0,
  ) {
    if (r)
      this.add(
        cached([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r)),
        c,
        x,
        y,
        z,
        1,
        1,
        1,
        rx,
        ry,
        rz,
      )
    else
      this.add(
        cached('box', () => new T.BoxGeometry()),
        c,
        x,
        y,
        z,
        w,
        h,
        d,
        rx,
        ry,
        rz,
      )
  }
  ball(
    c: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    rz = 0,
    seg = 8,
    gradient = 0.22,
    ry = 0,
    rx = 0,
  ) {
    this.add(
      cached('s' + seg, () => new T.SphereGeometry(1, seg, Math.ceil(seg * 0.65))),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      rx,
      ry,
      rz,
      gradient,
    )
  }
  cyl(
    c: Paint,
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    seg = 10,
    rx = 0,
    rz = 0,
    ry = 0,
  ) {
    const k = top / bottom
    this.add(
      cached('c' + [k, seg].join(), () => new T.CylinderGeometry(k, 1, 1, seg)),
      c,
      x,
      y,
      z,
      bottom,
      h,
      bottom,
      rx,
      ry,
      rz,
    )
  }
  beam(c: Paint, start: Point, end: Point, w: number, d = w, round = false) {
    const a = new T.Vector3(...start),
      b = new T.Vector3(...end),
      dir = b.clone().sub(a)
    const p = a.lerp(b, 0.5),
      len = dir.length()
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()),
      'YXZ',
    )
    if (round)
      this.add(
        cached('rod', () => new T.CylinderGeometry(0.5, 0.5, 1, 7)),
        c,
        p.x,
        p.y,
        p.z,
        w,
        len,
        d,
        rot.x,
        rot.y,
        rot.z,
      )
    else this.box(c, p.x, p.y, p.z, w, len, d, rot.x, rot.y, rot.z)
  }
  facade(c: Paint, points: number[][], depth: number, z = 0) {
    const g = new T.ExtrudeGeometry(new T.Shape(points.map(([x, y]) => new T.Vector2(x, y))), {
      depth,
      bevelEnabled: false,
    })
    this.add(g, c, 0, 0, z - depth / 2)
    g.dispose()
  }
  finish() {
    const g = new T.BufferGeometry()
    function attr(a: number[]) {
      return new T.Float32BufferAttribute(a, 3)
    }
    g.setAttribute('position', attr(this.pos))
    g.setAttribute('normal', attr(this.norm))
    g.setAttribute('color', attr(this.col))
    g.setIndex(this.ids)
    return g
  }
}

import { Model, pi, random } from '../src/world/model'

const ivory = '#fff3ce',
  dark = '#653c32',
  oak = '#ac5a2c',
  glass = '#255368',
  teal = '#269b91'
const sides = [-1, 1]
type Ridge = [number, number][]

// A segmented roof profile supports both the barn's gambrel and cottage gables.
function roof(m: Model, profile: Ridge, depth: number, tiles: boolean, z = 0) {
  const rand = random(233)
  const palette = tiles
    ? ['#c84224', '#e14c24', '#f05d2c', '#f67435', '#de4725']
    : ['#334765', '#415878', '#385172']
  for (let i = 1; i < profile.length; i++) {
    const [a, b] = profile[i - 1],
      [u, v] = profile[i]
    const len = Math.hypot(u - a, v - b),
      angle = Math.atan2(v - b, u - a),
      x = (u + a) / 2,
      y = (b + v) / 2
    m.box(tiles ? '#a23222' : '#29384e', x, y, z, len + 0.04, 0.17, depth, 0, 0, angle)
    const n = Math.ceil(depth / (tiles ? 0.37 : 0.56)),
      dz = depth / n
    const rows = tiles ? Math.ceil(len / 0.34) : 1
    for (let j = 0; j < rows; j++) {
      const t = (j + 0.5) / rows
      for (let k = 0; k < n; k++) {
        const zz = z + (k + 0.5) * dz - depth * 0.5
        const hue = palette[Math.floor(rand() * palette.length)]
        m.box(
          hue,
          a + (u - a) * t - 0.1 * Math.sin(angle),
          b + (v - b) * t + 0.1 * Math.cos(angle),
          zz,
          len / rows + 0.045,
          0.082,
          dz + 0.004,
          0,
          0,
          angle + (tiles ? Math.sign(angle) * 0.095 : 0),
        )
        if (!tiles)
          m.box(
            '#526c87',
            x - 0.15 * Math.sin(angle),
            y + 0.15 * Math.cos(angle),
            zz - dz / 2,
            len + 0.04,
            0.07,
            0.045,
            0,
            0,
            angle,
          )
      }
    }
    for (const s of sides) m.box(ivory, x, y - 0.02, z + s * depth * 0.5, len + 0.12, 0.19, 0.12, 0, 0, angle)
  }
  const [x, y] = profile[Math.floor(profile.length / 2)]
  m.cyl(tiles ? '#fb7936' : '#516887', x, y + 0.12, z, 0.13, 0.13, depth + 0.13, 10, pi / 2)
  for (const [a, b] of [profile[0], profile.at(-1)!])
    m.box(tiles ? oak : ivory, a, b - 0.04, z, 0.13, 0.18, depth + 0.09)
}

function windowBox(m: Model, x: number, y: number, z: number, side = false, shutters = false) {
  function box(c: string, dx: number, dy: number, dz: number, w: number, h: number, d: number) {
    m.box(c, x + (side ? dz : dx), y + dy, z + (side ? dx : dz), side ? d : w, h, side ? w : d)
  }
  box(dark, 0, 0, 0.03, 0.87, 0.94, 0.06)
  box(ivory, 0, 0, 0.07, 0.8, 0.89, 0.06)
  box(glass, 0, 0, 0.105, 0.65, 0.72, 0.03)
  box('#70b2ba', 0, -0.17, 0.125, 0.64, 0.31, 0.015)
  box(ivory, 0, 0, 0.14, 0.054, 0.78, 0.045)
  box(ivory, 0, 0, 0.14, 0.7, 0.058, 0.045)
  box(ivory, 0, -0.47, 0.12, 0.98, 0.09, 0.26)
  if (shutters) {
    for (const s of sides) {
      box(teal, s * 0.55, 0, 0.08, 0.28, 0.84, 0.105)
      for (let k = 0; k < 4; k++) box('#4bc2a5', s * 0.55, 0.26 - k * 0.17, 0.14, 0.24, 0.055, 0.04)
    }
    box(oak, 0, -0.52, 0.23, 0.87, 0.2, 0.3)
    box('#ed9249', 0, -0.44, 0.24, 0.92, 0.07, 0.32)
    for (let k = 0; k < 7; k++) {
      const t = (k - 3) * 0.116
      const xx = x + (side ? 0.26 : t),
        zz = z + (side ? t : 0.26)
      m.ball('#539634', xx, y - 0.35, zz, 0.12, 0.12, 0.12)
      m.ball(['#ffcc2c', '#ff4262', '#fffcee'][k % 3], xx, y - 0.23 + 0.035 * Math.sin(k * 4), zz, 0.075)
    }
  }
}

export function barn() {
  const m = new Model(),
    z = 2.05
  const ridge: Ridge = [
    [-1.95, 2.13],
    [-1.28, 3.32],
    [0, 3.94],
    [1.28, 3.32],
    [1.95, 2.13],
  ]
  m.facade(
    '#ad2520',
    [[-1.72, 0.05], [-1.72, 2.16], ...ridge.slice(1, -1), [1.72, 2.16], [1.72, 0.05]],
    z * 2,
  )
  const reds = ['#e43726', '#fa5135', '#dd3023', '#ec4026']
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.224,
      h = 3.92 - Math.abs(x) * 0.49 - Math.max(Math.abs(x) - 1.21, 0) * 1.62
    m.box(reds[(i + 7) % 4], x, h / 2, z, 0.214, h, 0.09)
  }
  for (const s of sides) {
    for (let i = -9; i <= 9; i++) m.box(reds[(i + 10) % 4], 1.72 * s, 1.14, i * 0.212, 0.075, 2.18, 0.202)
    m.box(ivory, 1.77 * s, 0.23, 0, 0.1, 0.15, z * 2)
    m.box(ivory, 1.76 * s, 2.05, 0, 0.12, 0.16, z * 2)
    for (const r of sides) m.box(ivory, 1.69 * s, 1.08, z * r, 0.16, 2.16, 0.19)
    m.box(ivory, s * 0.99, 1.02, z + 0.12, 0.15, 2.04, 0.18)
    const door = m.part(s < 0 ? 'leftDoor' : 'rightDoor')
    m.box('#482326', s * 0.46, 0.96, z + 0.059, 0.93, 1.9, 0.021)
    door.box('#b5201c', s * 0.47, 1, z + 0.13, 0.91, 1.92, 0.1)
    for (let i = 0; i < 5; i++)
      door.box(reds[i % 4], s * (0.12 + i * 0.17), 0.97, z + 0.191, 0.154, 1.77, 0.04)
    for (const t of sides)
      door.beam(
        ivory,
        [s * 0.04, t > 0 ? 0.16 : 1.75, z + 0.235],
        [s * 0.89, t > 0 ? 1.75 : 0.16, z + 0.235],
        0.097,
        0.07,
      )
    door.box(ivory, s * 0.05, 0.95, z + 0.25, 0.075, 1.8, 0.075)
    door.ball(dark, s * 0.15, 0.96, z + 0.31, 0.055)
    for (const h of [0.33, 1.64]) door.box('#523336', s * 0.86, h, z + 0.292, 0.27, 0.078, 0.05)
    m.beam(ivory, [s * 0.95, 2.14, z + 0.085], [s * 1.52, 2.75, z + 0.085], 0.095, 0.12)
  }
  for (const k of [-1.12, 0.92]) windowBox(m, 1.76, 1.28, k, true)
  m.box(ivory, 0, 2.04, z + 0.12, 3.52, 0.18, 0.18)
  m.box(dark, 0, 1.92, z + 0.21, 2.44, 0.07, 0.08)
  m.box(ivory, 0, 2.84, z + 0.08, 1.01, 1.02, 0.14)
  m.box('#62252a', 0, 2.84, z + 0.16, 0.83, 0.83, 0.06)
  for (let i = -2; i <= 2; i++) m.box('#cb3025', i * 0.156, 2.84, z + 0.205, 0.131, 0.75, 0.03)
  for (const s of sides)
    m.beam(ivory, [-0.38, 2.84 + s * 0.38, z + 0.25], [0.38, 2.84 - s * 0.38, z + 0.25], 0.085, 0.06)
  roof(m, ridge, 4.59, false)
  m.box(ivory, 0, 4.23, -0.33, 0.79, 0.87, 0.79)
  for (let k = 0; k < 4; k++) {
    m.box('#593839', 0, 4.18 + k * 0.108, 0.075, 0.53, 0.065, 0.045)
    m.box('#593839', 0.4, 4.18 + k * 0.108, -0.33, 0.045, 0.065, 0.53)
  }
  m.box('#a22521', 0, 4.66, -0.33, 1.06, 0.12, 1.06)
  m.cyl('#db3422', 0, 4.95, -0.33, 0.055, 0.78, 0.56, 4, 0, 0, pi / 4)
  m.cyl('#5e3727', 0, 5.47, -0.33, 0.029, 0.03, 0.61)
  m.ball('#ffbc22', 0, 5.79, -0.33, 0.085)
  m.box('#ffc42a', 0.19, 5.6, -0.33, 0.44, 0.21, 0.045, 0, 0, 0.12)
  return m
}

export function cottage() {
  const m = new Model(),
    z = 1.53
  m.facade(
    '#ffce74',
    [
      [-1.87, 0.08],
      [-1.87, 2.04],
      [0, 3.47],
      [1.87, 2.04],
      [1.87, 0.08],
    ],
    z * 2,
  )
  m.box('#c79065', 0, 0.21, 0, 3.86, 0.42, 3.19)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) m.box('#ffe2a5', s * 1.82, 0.65 + i * 0.5, z, 0.21, 0.21, 0.1)
    windowBox(m, s * 1.19, 1.21, z, false, true)
    windowBox(m, 1.87, 1.2, s * 0.79, true, true)
  }
  m.box(dark, 0, 1.06, z + 0.075, 1.01, 1.72, 0.16)
  const door = m.part('houseDoor')
  door.box(teal, 0, 1.05, z + 0.18, 0.84, 1.6, 0.1)
  for (let i = 0; i < 4; i++) door.box('#369482', -0.31 + i * 0.207, 0.75, z + 0.24, 0.18, 0.91, 0.04)
  door.box(ivory, 0, 1.49, z + 0.24, 0.57, 0.53, 0.05)
  door.box(glass, 0, 1.49, z + 0.28, 0.45, 0.4, 0.04)
  door.box(ivory, 0, 1.49, z + 0.31, 0.048, 0.4, 0.04)
  door.ball('#ffac16', 0.29, 1.05, z + 0.31, 0.069)
  for (let i = 0; i < 3; i++)
    m.box(
      ['#b48258', '#dbab77', '#f7c68c'][i],
      0,
      0.06 + 0.115 * i,
      z + 0.55 - 0.14 * i,
      1.56 - i * 0.136,
      0.13,
      1.16 - i * 0.27,
      0,
      0,
      0,
      0.04,
    )
  for (const s of sides) {
    m.cyl(ivory, s * 0.585, 1.19, 2.28, 0.071, 0.085, 1.82, 8)
    m.box(oak, s * 0.585, 0.56, 2.28, 0.21, 0.47, 0.21)
  }
  m.box(ivory, 0, 2.08, 2.06, 1.7, 0.12, 1.16)
  m.box(teal, 0, 2.21, 2.07, 1.81, 0.16, 1.26, 0.185)
  for (let i = -4; i <= 4; i++) m.box('#49bca3', i * 0.21, 2.304, 2.07, 0.043, 0.04, 1.26, 0.185)
  m.cyl(ivory, 0, 2.85, z + 0.09, 0.382, 0.382, 0.14, 24, pi / 2)
  m.cyl(glass, 0, 2.85, z + 0.18, 0.281, 0.281, 0.08, 24, pi / 2)
  m.box(ivory, 0, 2.85, z + 0.24, 0.06, 0.56, 0.05)
  m.box(ivory, 0, 2.85, z + 0.24, 0.56, 0.06, 0.05)
  roof(
    m,
    [
      [-2.15, 1.99],
      [0, 3.58],
      [2.15, 1.99],
    ],
    3.69,
    true,
  )
  m.box('#ac4b2c', 0.97, 3.21, -0.79, 0.52, 1.39, 0.55)
  for (let i = 0; i < 4; i++) m.box('#d26b3c', 0.97, 3.12 + i * 0.19, -0.79, 0.55, 0.04, 0.57)
  m.box('#fff0cb', 0.97, 3.92, -0.79, 0.67, 0.19, 0.69)
  m.box(dark, 0.97, 4.02, -0.79, 0.44, 0.04, 0.46)
  return m
}

export function well() {
  const m = new Model()
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 3; j++) {
      const a = (pi * (i + j * 0.5)) / 6
      m.box(
        ['#ceac86', '#f4ddb1', '#b79573', '#e1c49f'][(i * 3 + j) % 4],
        0.61 * Math.sin(a),
        0.128 + j * 0.234,
        0.61 * Math.cos(a),
        0.32,
        0.22,
        j === 2 ? 0.29 : 0.23,
        0,
        a,
        0,
        0.038,
      )
    }
  }
  m.cyl('#22666e', 0, 0.41, 0, 0.53, 0.53, 0.09)
  for (const s of sides) m.box(oak, s * 0.59, 1.21, 0, 0.139, 1.51, 0.155)
  m.cyl(dark, 0, 1.32, 0, 0.08, 0.08, 1.71, 12, 0, pi / 2)
  m.cyl('#e3ab58', 0, 1.32, 0, 0.113, 0.113, 0.37, 12, 0, pi / 2)
  m.cyl('#be8a4c', 0, 0.92, 0, 0.026, 0.026, 0.76)
  m.box(oak, 0.83, 1.16, 0, 0.07, 0.39, 0.09)
  m.box(dark, 0.95, 0.97, 0, 0.28, 0.078, 0.085)
  roof(
    m,
    [
      [-0.91, 1.87],
      [0, 2.4],
      [0.91, 1.87],
    ],
    1.37,
    true,
  )
  return m
}

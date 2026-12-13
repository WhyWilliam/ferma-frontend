import { Model, pi, random } from './model'
const wood = '#ad612d',
  rim = '#f2b562',
  dark = '#794328',
  metal = '#514743'

export function fencePost() {
  const m = new Model()
  m.box(wood, 0, 0.395, 0, 0.158, 0.82, 0.16, 0, 0, 0, 0.017)
  m.box('#d98c42', 0, 0.765, 0, 0.192, 0.104, 0.192)
  m.cyl(rim, 0, 0.852, 0, 0.068, 0.134, 0.075, 4, 0, 0, pi / 4)
  return m.finish()
}

export function plank() {
  const m = new Model()
  for (const y of [0.29, 0.602]) {
    m.box('#d88639', 0, y, 0, 1, 0.142, 0.09)
    m.box(rim, 0, y + 0.066, 0, 1, 0.028, 0.096)
  }
  return m.finish()
}

export function hay() {
  const m = new Model()
  m.cyl('#f9af18', 0, 0.427, 0, 0.46, 0.46, 0.85, 16, pi / 2)
  for (const s of [-1, 1]) {
    m.cyl('#ac6617', 0, 0.427, s * 0.247, 0.473, 0.473, 0.059, 16, pi / 2)
    for (let i = 0; i < 5; i++) {
      const radius = 0.442 - i * 0.084
      m.cyl(
        i % 2 ? '#e9920a' : '#ffc532',
        0,
        0.427,
        s * (0.432 + 0.01 * i),
        radius,
        radius,
        0.022,
        16,
        pi / 2,
      )
    }
  }
  return m.finish()
}

export function barrel() {
  const m = new Model()
  for (const s of [-1, 1]) {
    m.cyl(wood, 0, 0.338 + s * 0.156, 0, s > 0 ? 0.259 : 0.295, s > 0 ? 0.295 : 0.259, 0.32, 12)
    m.cyl(metal, 0, 0.338 + s * 0.204, 0, 0.293, 0.293, 0.058, 12)
  }
  m.cyl(rim, 0, 0.662, 0, 0.238, 0.238, 0.02, 12)
  return m.finish()
}

export function field() {
  const m = new Model(),
    r = random(13)
  m.box('#844320', 0, 0.057, 0, 1.874, 0.17, 1.453, 0, 0, 0, 0.084)
  m.box('#a35329', 0, 0.104, 0, 1.82, 0.198, 1.41, 0, 0, 0, 0.091)
  for (let i = -2; i <= 2; i++) {
    m.ball('#b7622f', i * 0.353, 0.17, 0, 0.183, 0.097, 0.697, 0, 9, 0.31)
    for (let k = 0; k < 8; k++)
      m.ball(
        k % 3 ? '#8f4425' : '#de8840',
        i * 0.35 + r() * 0.225 - 0.104,
        0.25,
        r() * 1.23 - 0.62,
        0.048,
        0.03,
        0.046,
        0,
        5,
      )
  }
  return m.finish()
}

export function stones(i: number) {
  const m = new Model()
  m.ball(['#a59985', '#bcb7aa', '#e6ce9e'][i], 0, 0.095, 0, 0.365, 0.238, 0.28, 0.15, 7, 0.37)
  return m.finish()
}

export function cattail() {
  const m = new Model()
  for (let i = -1; i <= 1; i++) {
    m.cyl('#76912e', i * 0.124, 0.31, i * 0.133, 0.018, 0.026, 0.64, 5, 0, -0.17 * i)
    m.cyl('#8b441e', i * 0.18, 0.682, i * 0.133, 0.052, 0.044, 0.21, 7, 0, -0.17 * i)
    m.ball('#80ab24', i * 0.175, 0.257, i * 0.08, 0.044, 0.3, 0.077, 0.326 * i, 6)
  }
  return m.finish()
}

export function duck() {
  const m = new Model()
  m.ball('#fff8d8', 0, 0.131, 0, 0.187, 0.178, 0.277)
  m.ball('#fff8d8', 0, 0.341, 0.173, 0.155)
  m.ball('#ff9100', 0, 0.304, 0.325, 0.094, 0.046, 0.102)
  for (const s of [-1, 1]) {
    m.ball('#3a2925', s * 0.115, 0.371, 0.25, 0.026)
    m.ball('#ffeab6', s * 0.158, 0.162, -0.06, 0.049, 0.112, 0.175)
  }
  return m.finish()
}

export function lily() {
  const m = new Model()
  m.cyl('#559c36', 0, 0.044, 0, 0.242, 0.235, 0.029, 11)
  for (let i = 0; i < 7; i++) {
    const a = ((pi * 2) / 7) * i
    m.ball('#ffb8cb', 0.081 * Math.cos(a), 0.099, 0.081 * Math.sin(a), 0.062, 0.085, 0.057, 0.46, 6)
  }
  m.ball('#ffdb32', 0, 0.129, 0, 0.062)
  return m.finish()
}

export function cart() {
  const m = new Model()
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const t = (i * pi) / 6
      m.beam(wood, [s * 0.524, 0.36, 0], [s * 0.524, 0.36 + 0.32 * Math.cos(t), 0.32 * Math.sin(t)], 0.043)
    }
    m.add(new TorusGeometry(0.327, 0.049, 6, 16), dark, s * 0.524, 0.36, 0, 1, 1, 1, 0, pi / 2)
    m.box(wood, s * 0.33, 0.316, 0.48, 0.082, 0.11, 2.14, 0.122)
    m.cyl(dark, s * 0.544, 0.36, 0, 0.082, 0.082, 0.17, 10, 0, pi / 2)
    for (let i = 0; i < 3; i++) {
      m.box(i % 2 ? '#e58336' : '#b95426', s * 0.409, 0.479 + i * 0.12, 0, 0.082, 0.104, 1.24)
      m.box(wood, 0, 0.479 + i * 0.12, s * 0.6, 0.806, 0.104, 0.084)
    }
  }
  m.box(wood, 0, 0.41, 0, 0.87, 0.104, 1.2)
  const r = random(17)
  for (let i = 0; i < 36; i++)
    m.ball(i % 3 ? '#e72612' : '#fd5420', r() * 0.62 - 0.31, 0.73 + r() * 0.126, r() * 0.99 - 0.5, 0.112)
  return m.finish()
}
import { TorusGeometry } from 'three'

export function windmill() {
  const m = new Model()
  m.cyl('#ffe7b0', 0, 1.61, 0, 0.714, 1.047, 3.22, 14)
  m.cyl('#b4572b', 0, 0.226, 0, 1.04, 1.107, 0.436, 14)
  m.cyl('#ac4323', 0, 3.09, 0, 1.076, 1.076, 0.224, 14)
  m.cyl('#ec4a21', 0, 3.716, 0, 0.06, 1.189, 1.19, 14)
  m.ball('#f4b433', 0, 4.35, 0, 0.143)
  m.box(dark, 0, 0.636, 0.956, 0.674, 1.29, 0.19)
  m.cyl(metal, 0, 2.946, 1.121, 0.141, 0.161, 0.88, 10, pi / 2)
  const blades = new Model()
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2 + 0.63
    const c = Math.cos(a),
      s = Math.sin(a)
    blades.box(wood, 1.125 * c, 2.946 + 1.125 * s, 1.5, 2.25, 0.122, 0.103, 0, 0, a)
    blades.box(
      '#ffefbb',
      1.436 * c - 0.216 * s,
      2.946 + 1.436 * s + 0.216 * c,
      1.482,
      1.588,
      0.426,
      0.062,
      0,
      0,
      a,
    )
    for (let j = 0; j < 5; j++) {
      const d = 0.71 + j * 0.371
      blades.box('#c9853e', d * c - 0.225 * s, 2.946 + d * s + 0.225 * c, 1.543, 0.044, 0.465, 0.064, 0, 0, a)
    }
  }
  blades.cyl('#f8ba37', 0, 2.946, 1.596, 0.145, 0.209, 0.191, 12, pi / 2)
  return { base: m.finish(), rotor: blades.finish().translate(0, -2.946, -1.5) }
}

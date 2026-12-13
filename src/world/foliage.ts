import { Model, pi, random, type Point } from './model'

const leaf = ['#438728', '#5fa52c', '#83bd2a', '#399342', '#8abd22', '#589630']
export function tree(kind: number) {
  const m = new Model(),
    r = random(127 + kind)
  const apple = kind === 0,
    pine = kind === 1
  const colors = apple
    ? ['#347c2b', '#40942c', '#65a824', '#438b19']
    : kind === 2
      ? ['#7fa720', '#96ba1d', '#b0ca27', '#80bc2a']
      : kind === 3
        ? ['#1d763a', '#308732', '#48962d', '#449e30']
        : ['#bd6415', '#e68a13', '#f4ac17', '#ecc01e']
  m.cyl('#8f5127', 0, 0.82, 0, 0.108, 0.225, 1.67, 9)
  for (let i = 0; i < 5; i++) {
    const a = pi * 0.4 * i
    m.beam('#965327', [0, 0.36, 0], [0.38 * Math.cos(a), 0.019, 0.38 * Math.sin(a)], 0.153, 0.14, true)
    if (!pine)
      m.beam(
        '#995427',
        [0, 0.72 + r() * 0.4, 0],
        [0.7 * Math.cos(a), 1.75, 0.7 * Math.sin(a)],
        0.183,
        0.17,
        true,
      )
  }
  if (pine) {
    for (let i = 0; i < 4; i++) {
      const radius = 1.03 - i * 0.169,
        y = 0.69 + i * 0.68
      m.cyl(
        ['#146839', '#1f8245', '#299941', '#4aa73a'][i],
        0,
        y + 0.61,
        0,
        0.055,
        radius,
        1.39 - i * 0.066,
        10,
        0,
        0,
        i,
      )
      for (let j = 0; j < 7; j++) {
        const a = ((pi * 2) / 7) * j + i
        m.ball(
          i === 3 ? '#61b52f' : '#2e8e43',
          Math.sin(a) * radius * 0.72,
          y + 0.132,
          Math.cos(a) * radius * 0.72,
          0.27,
          0.25,
          0.27,
          0,
          6,
        )
      }
    }
  } else {
    m.ball(colors[0], 0, 1.87, 0, 1.19, 1, 1.13, 0, 10, 0.44)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        rad = i < 8 ? 0.81 : 0.47,
        y = i < 8 ? 1.64 + r() * 0.33 : 2.26 + r() * 0.22
      const x = Math.cos(a),
        z = Math.sin(a),
        s = 0.5 + r() * 0.23
      m.ball(colors[i % 4], rad * x, y, rad * z, s, s * 0.99, s, 0.18, 8, 0.49)
      if (apple) {
        for (let j = 0; j < 2; j++) {
          const xx = (rad + s * 0.94) * x + j * 0.235 * z,
            zz = (rad + s * 0.94) * z - j * 0.235 * x,
            yy = y + j * 0.215 - 0.108
          m.ball(j ? '#ea2015' : '#ff421c', xx, yy, zz, 0.128, 0.145, 0.128, 0, 8, 0.41)
          m.ball('#a0c52d', xx + 0.049, yy + 0.131, zz, 0.096, 0.036, 0.052, 0.56, 6)
        }
      }
    }
    m.ball(colors[2], 0.062, 2.7, 0.12, 0.6, 0.51, 0.61, 0, 9, 0.47)
  }
  return m.finish()
}

export function bush() {
  const m = new Model()
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    m.ball(
      leaf[(i + 3) % 6],
      Math.sin(a) * 0.35,
      0.24 + i * 0.034,
      Math.cos(a) * 0.3,
      0.33,
      0.32,
      0.34,
      0,
      7,
      0.54,
    )
  }
  return m.finish()
}

export function tuft() {
  const m = new Model()
  for (let i = -1; i <= 1; i++)
    m.cyl(i ? '#6da228' : '#a8cd27', i * 0.053, 0.105, 0, 0.002, 0.046, i ? 0.203 : 0.309, 4, 0, -i * 0.58)
  return m.finish()
}

export function flowers(kind: number) {
  const m = new Model(),
    r = random(3)
  for (let i = 0; i < 5; i++) {
    const x = r() * 0.74 - 0.37,
      z = r() * 0.54 - 0.27,
      y = 0.17 + r() * 0.23
    m.cyl('#468820', x, y * 0.51, z, 0.015, 0.022, y, 5)
    m.ball('#549327', x - 0.05, y * 0.46, z, 0.058, 0.109, 0.043, 0.6, 5)
    for (let j = 0; j < 5; j++) {
      const a = j * pi * 0.4
      m.ball(
        ['#fff9e2', '#ffb705', '#ff5e65'][kind],
        x + 0.064 * Math.sin(a),
        y + 0.025 * Math.cos(a),
        z + 0.056 * Math.cos(a),
        0.052,
        0.049,
        0.051,
        0,
        5,
      )
    }
    m.ball('#ff9211', x, y + 0.027, z, 0.051, 0.056, 0.055, 0, 5)
  }
  return m.finish()
}

export function sunflower() {
  const m = new Model()
  m.cyl('#51851b', 0, 0.47, 0, 0.024, 0.044, 0.98, 7)
  for (const s of [-1, 1]) m.ball('#599c28', s * 0.122, 0.42 + s * 0.117, 0, 0.201, 0.066, 0.094, 0.55 * s)
  for (let i = 0; i < 11; i++) {
    const a = (i * pi * 2) / 11
    m.ball('#ffbc04', Math.sin(a) * 0.175, 0.982 + Math.cos(a) * 0.17, 0, 0.074, 0.128, 0.065, -a, 6)
  }
  m.ball('#773610', 0, 0.983, 0.049, 0.142, 0.144, 0.084)
  return m.finish()
}

export function wheat() {
  const m = new Model(),
    r = random(311)
  for (let i = 0; i < 6; i++) {
    const x = r() * 0.33 - 0.165,
      z = r() * 0.34 - 0.17,
      h = 0.48 + r() * 0.26,
      k = r() * 0.3 - 0.15
    m.cyl('#eaa21c', x, h * 0.5, z, 0.012, 0.022, h, 5, 0, k)
    m.ball(i % 2 ? '#fbb409' : '#ffcf21', x + 0.08, h * 0.51, z, 0.041, 0.218, 0.048, -0.55, 5)
    const head: Point = [x - k * h * 0.49, h, z]
    m.ball(['#ffe044', '#ffca0b', '#fca508'][i % 3], ...head, 0.068, 0.181, 0.069, k, 6, 0.45)
    m.cyl('#ffe95c', head[0], h + 0.166, z, 0.004, 0.046, 0.16, 5, 0, k)
  }
  return m.finish()
}

export function vegetable(pumpkin: boolean) {
  const m = new Model()
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    m.ball(
      leaf[i % 6],
      0.175 * Math.sin(a),
      0.213,
      0.175 * Math.cos(a),
      0.122,
      0.245,
      0.097,
      0,
      7,
      0.38,
      a,
      1.04,
    )
    if (pumpkin)
      m.ball(
        i % 2 ? '#f67b0a' : '#ff8b0c',
        0.125 * Math.sin(a),
        0.296,
        0.125 * Math.cos(a),
        0.121,
        0.189,
        0.124,
      )
  }
  if (pumpkin) m.cyl('#587619', 0, 0.482, 0, 0.029, 0.045, 0.147, 7, 0, 0.25)
  else m.ball('#a5d739', 0, 0.258, 0, 0.162, 0.178, 0.161)
  return m.finish()
}

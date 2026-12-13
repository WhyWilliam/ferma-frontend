export const cameraConfig = {
  yaw: (34 * Math.PI) / 180,
  elevation: (37 * Math.PI) / 180,
  minZoom: 0.73,
  maxZoom: 2.45,
  dragThreshold: 6,
  center: { x: 0, z: 0 },
  maxPanX: 11,
  maxPanY: 7,
  pixelRatio: 1.65,
}
export const balance = {
  initialCoins: 100,
  initialCrystals: 0,
  plantCost: 10,
  wheatYield: 4,
  buyPrice: 8,
  sellPrice: 5,
  stages: [0.2, 0.4, 0.7, 1],
  wheatSeconds: 60,
  feedWheat: 2,
  milkSeconds: 90,
  milkYield: 1,
}

export const motionConfig = { reducedQuality: false, fps: 60, economyFps: 30, wind: 1, cowSpeed: 0.39 }

// Provisional cumulative thresholds. Each level unlocks its portrait trim.
export const progression = {
  wheatXp: 10,
  levels: [
    { xp: 0, frame: '#ffc34c', name: 'Мёд' },
    { xp: 50, frame: '#91d645', name: 'Клевер' },
    { xp: 130, frame: '#48cdb3', name: 'Мята' },
    { xp: 250, frame: '#ff9863', name: 'Абрикос' },
    { xp: 430, frame: '#f37a78', name: 'Земляника' },
    { xp: 680, frame: '#76c7f5', name: 'Незабудка' },
    { xp: 1000, frame: '#eb9236', name: 'Янтарь' },
    { xp: 1400, frame: '#35b579', name: 'Изумруд' },
    { xp: 1900, frame: '#d44d4e', name: 'Рябина' },
    { xp: 2500, frame: '#ffe046', name: 'Золотой колос' },
  ],
}

export const beds = [
  'wheat',
  'wheat',
  'lettuce',
  'wheat',
  'wheat',
  'empty',
  'pumpkin',
  'empty',
  'lettuce',
].map((initial, id) => ({
  initial,
  x: -2.59 + (id % 3) * 2.08,
  z: 2.743 + Math.floor(id / 3) * 1.632,
}))

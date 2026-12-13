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
  capacity: 100,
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

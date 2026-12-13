import { balance as cfg, beds, progression } from '../GAME_CONFIG'

export type Stock = Record<string, number>
export interface FarmState {
  xp: number
  coins: number
  stock: Stock
  planted: (number | null)[]
  cleared: boolean[]
  effects: boolean
}
export function initialState(): FarmState {
  return {
    xp: 0,
    coins: cfg.initialCoins,
    stock: { wheat: 0 },
    planted: beds.map((b) => (b.initial === 'wheat' ? 0 : null)),
    cleared: beds.map(() => false),
    effects: true,
  }
}
export const inventory = {
  used(stock: Stock) {
    return Object.values(stock).reduce((a, b) => a + b, 0)
  },
  space(stock: Stock) {
    return Math.max(0, cfg.capacity - this.used(stock))
  },
  add(stock: Stock, item: string, delta: number) {
    const value = (stock[item] ?? 0) + delta
    if (!Number.isSafeInteger(value) || value < 0) throw Error('На складе недостаточно продукции')
    if (delta > this.space(stock)) throw Error('Склад заполнен. Продай пшеницу на рынке.')
    stock[item] = value
  },
}
export function changeCoins(s: FarmState, delta: number) {
  const n = s.coins + delta
  if (!Number.isSafeInteger(n) || n < 0) throw Error('Недостаточно монет')
  s.coins = n
}
export function growth(start: number | null, now: number) {
  if (start === null) return -1
  if (start === 0) return 1
  return Math.min(1, Math.max(0, (now - start) / (cfg.wheatSeconds * 1000)))
}
export function stage(p: number) {
  if (p < 0) return 0
  return 1 + cfg.stages.filter((limit) => p >= limit).length
}
export function timer(p: number) {
  const n = Math.ceil((1 - p) * cfg.wheatSeconds)
  return [Math.floor(n / 60), n % 60].map((v) => String(v).padStart(2, '0')).join(':')
}
export function readyBeds(s: FarmState, now: number) {
  return s.planted.flatMap((time, id) => (growth(time, now) === 1 ? [id] : []))
}

export function maximum(s: FarmState, buy: boolean) {
  return buy ? Math.min(inventory.space(s.stock), Math.floor(s.coins / cfg.buyPrice)) : s.stock.wheat
}

export type Action =
  | { kind: 'plant'; id: number }
  | { kind: 'harvest'; ids: number[] }
  | { kind: 'trade'; buy: boolean; amount: number }
  | { kind: 'effects' }
export function transaction(current: FarmState, a: Action, now: number) {
  const s: FarmState = {
    ...current,
    stock: { ...current.stock },
    planted: current.planted.slice(),
    cleared: current.cleared.slice(),
  }
  const collected: number[] = []
  switch (a.kind) {
    case 'plant':
      if (!Number.isInteger(a.id) || s.planted[a.id] !== null) throw Error('Грядка уже занята')
      changeCoins(s, -cfg.plantCost)
      s.planted[a.id] = now
      s.cleared[a.id] = true
      break
    case 'harvest':
      for (const id of new Set(a.ids)) {
        if (!Number.isInteger(id) || !beds[id] || growth(s.planted[id], now) < 1) continue
        if (inventory.space(s.stock) < cfg.wheatYield) {
          if (!collected.length) throw Error('Не хватает места на складе. Продай пшеницу на рынке.')
          break
        }
        inventory.add(s.stock, 'wheat', cfg.wheatYield)
        s.planted[id] = null
        s.cleared[id] = true
        collected.push(id)
      }
      break
    case 'trade': {
      const { amount, buy } = a
      if (!Number.isSafeInteger(amount) || amount <= 0) throw Error('Введи целое количество больше нуля')
      inventory.add(s.stock, 'wheat', buy ? amount : -amount)
      changeCoins(s, amount * (buy ? -cfg.buyPrice : cfg.sellPrice))
      break
    }
    case 'effects':
      s.effects = !s.effects
      break
  }
  const earned = collected.length * progression.wheatXp
  s.xp += earned
  if (!Number.isSafeInteger(s.xp)) throw Error('Не удалось начислить опыт')
  return { state: s, collected, earned }
}

export function levelProgress(xp: number) {
  const levels = progression.levels
  let index = 0
  while (index + 1 < levels.length && xp >= levels[index + 1].xp) index++
  const current = levels[index],
    next = levels[index + 1]
  return {
    level: index + 1,
    frame: current.frame,
    name: current.name,
    value: xp - current.xp,
    goal: next ? next.xp - current.xp : null,
    remaining: next ? next.xp - xp : 0,
  }
}

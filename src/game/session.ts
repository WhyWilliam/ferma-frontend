import { beds } from '../GAME_CONFIG'
import { initialState, transaction, type Action, type FarmState } from './systems'

export const saveKey = 'apple-meadow.farm.v1'

export function restore(raw: string | null): FarmState {
  if (!raw) return initialState()
  const data = JSON.parse(raw)
  const valid = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
  if (
    (data.xp !== undefined && !valid(data.xp)) ||
    (data.crystals !== undefined && !valid(data.crystals)) ||
    !valid(data.coins) ||
    !valid(data.stock?.wheat) ||
    !Object.values(data.stock).every(valid) ||
    !Array.isArray(data.planted) ||
    data.planted.length !== beds.length ||
    !data.planted.every((v: unknown) => v === null || valid(v))
  )
    throw Error('Не удалось прочитать сохранение. Данные не изменены.')
  return { ...initialState(), ...data }
}

export class Session {
  private listeners = new Set<() => void>()
  private state = initialState()
  selected: number | null = null
  barnPoint = { x: 0, y: 0 }
  blockMap?: (blocked: boolean) => void
  pick?: (target: number | 'barn' | null) => void
  constructor() {
    this.state = restore(localStorage.getItem(saveKey))
  }
  get = () => this.state
  subscribe = (notify: () => void) => {
    this.listeners.add(notify)
    return () => {
      this.listeners.delete(notify)
    }
  }
  refresh = () => {
    this.state = restore(localStorage.getItem(saveKey))
    this.listeners.forEach((fn) => fn())
  }
  async apply(a: Action) {
    const commit = () => {
      const current = restore(localStorage.getItem(saveKey))
      const result = transaction(current, a, Date.now())
      localStorage.setItem(saveKey, JSON.stringify(result.state))
      this.state = result.state
      this.listeners.forEach((fn) => fn())
      return result
    }
    return navigator.locks ? navigator.locks.request(saveKey, commit) : commit()
  }
}

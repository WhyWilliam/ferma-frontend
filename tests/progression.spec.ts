import { test, expect } from '@playwright/test'
import { progression } from '../src/GAME_CONFIG'
import { initialState, transaction, levelProgress } from '../src/game/systems'
import { saveKey, restore } from '../src/game/session'

test('Старое сохранение получает только поле опыта', () => {
  const legacy = {
    coins: 137,
    planted: [0, 0, null, null, 1234567, null, null, null, null],
    cleared: Array(9).fill(true),
    stock: { wheat: 12 },
    effects: false,
  }
  expect(restore(JSON.stringify(legacy))).toEqual({ ...legacy, xp: 0 })
  expect(() => restore(JSON.stringify({ ...legacy, xp: -100 }))).toThrow()
})

test('Опыт только за принятый урожай. Переполнение, повторное нажатие, торговля и пороги', () => {
  const s = initialState()
  s.stock.wheat = 96
  const cut = { kind: 'harvest' as const, ids: [0, 0, 1, 3, 4] }
  const result = transaction(s, cut, Date.now())
  expect(result.state.xp).toBe(10)
  expect(result.collected).toEqual([0])
  expect(transaction(result.state, { kind: 'harvest', ids: [0] }, Date.now()).earned).toBe(0)
  expect(() => transaction(result.state, cut, Date.now())).toThrow()
  const sold = transaction(result.state, { kind: 'trade', buy: false, amount: 10 }, Date.now()).state
  const bought = transaction(sold, { kind: 'trade', buy: true, amount: 10 }, Date.now()).state
  expect(bought.xp).toBe(10)
  expect(transaction(bought, { kind: 'plant', id: 0 }, Date.now()).earned).toBe(0)
  for (const [index, entry] of progression.levels.entries()) {
    const p = levelProgress(entry.xp)
    expect(p.level).toBe(index + 1)
    expect(p.value).toBe(0)
    if (index) expect(levelProgress(entry.xp - 1).level).toBe(index)
  }
  expect(levelProgress(1240)).toMatchObject({ level: 7, value: 240, goal: 400 })
  expect(levelProgress(3000)).toMatchObject({ level: 10, goal: null, remaining: 0 })
})

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
test('Новый уровень, перенос избытка, настройки и перезапуск', async ({ page }) => {
  const seed = initialState()
  seed.xp = 30
  await page.addInitScript(
    ({ key, seed }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(seed))
    },
    { key: saveKey, seed },
  )
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const xp = page.getByTestId('xp')
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/')
  await expect(xp).toHaveText('30 / 50', { timeout: 15000 })
  await expect(page.locator('.locked')).toBeDisabled()
  await expect(page.locator('.portrait img')).toHaveJSProperty('naturalWidth', 256)
  await button('Собрать 4').tap()
  await expect(page.locator('.levelUp')).toContainText('Новый уровень 2')
  await expect(xp).toHaveText('20 / 80')
  await page.locator('.player').tap()
  await expect(page.locator('.levelInfo')).toContainText('Клевер')
  await button('Все уровни').tap()
  await expect(page.locator('.rank')).toHaveCount(10)
  await expect(page.locator('.rank.current')).toContainText('Клевер')
  await button('Закрыть').tap()
  await button('Настройки').tap()
  await page.getByRole('switch', { name: 'Метки грядок' }).tap()
  await button('Закрыть').tap()
  await button('Склад').tap()
  await expect(page.locator('.stock')).toContainText('16 шт.')
  await page.reload()
  await expect(xp).toHaveText('20 / 80', { timeout: 15000 })
  await expect(page.locator('.hud')).toHaveAttribute('data-markers', 'false')
  await expect(page.locator('.levelUp')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('Панели помещаются на узком экране и учитывают отступы Telegram', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.player')).toBeVisible({ timeout: 15000 })
  await page.addStyleTag({
    content:
      ':root {--tg-safe-area-inset-top:18px;--tg-content-safe-area-inset-top:30px;--tg-safe-area-inset-bottom:17px}',
  })
  for (const [width, height] of [
    [320, 568],
    [442, 736],
    [844, 390],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('canvas')).toHaveCSS('width', width + 'px')
    const rects = await page.locator('.player,.resources,.rail,.actions>button').evaluateAll((nodes) =>
      nodes.map((el) => {
        const { x, y, right, bottom } = el.getBoundingClientRect()
        return { x, y, right, bottom }
      }),
    )
    for (const [i, a] of rects.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(0)
      expect(a.y).toBeGreaterThanOrEqual(48)
      expect(a.right).toBeLessThanOrEqual(width)
      expect(a.bottom).toBeLessThanOrEqual(height - 17)
      for (const b of rects.slice(i + 1)) {
        expect(a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y).toBeTruthy()
      }
    }
  }
})

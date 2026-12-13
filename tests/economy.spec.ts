import { test, expect } from '@playwright/test'
import { initialState, transaction, stage, growth, readyBeds, maximum } from '../src/game/systems'
import { restore, saveKey } from '../src/game/session'

test('Стадии роста, прибыль, защита от повторной посадки и сбора', () => {
  const s = initialState(),
    now = 123000
  const sow = { kind: 'plant', id: 5 } as const
  const planted = transaction(s, sow, now).state
  expect(s.coins).toBe(100)
  expect(planted.coins).toBe(90)
  expect(() => transaction(planted, sow, now)).toThrow()
  expect(() => transaction({ ...s, coins: 9 }, sow, now)).toThrow()
  expect(stage(growth(null, now))).toBe(0)
  expect(
    [0, 11999, 12000, 24000, 42000, 59999, 60000, 10000000].map((ms) =>
      stage(growth(planted.planted[5], now + ms)),
    ),
  ).toEqual([1, 1, 2, 3, 4, 4, 5, 5])
  const cut = { kind: 'harvest' as const, ids: [5, 5] }
  expect(transaction(planted, cut, now + 59999).state.stock.wheat).toBe(0)
  const stored = restore(JSON.stringify(planted))
  const result = transaction(stored, cut, now + 60000).state
  expect(transaction(result, cut, now + 60001).state.stock.wheat).toBe(4)
  const sold = transaction(result, { kind: 'trade', buy: false, amount: 4 }, now + 61000).state
  expect(sold.coins).toBe(110)
  expect(sold.stock.wheat).toBe(0)
})
test('Сбор без лимита склада, целые количества и цены', () => {
  const s = initialState(),
    now = 1000000,
    ids = readyBeds(s, now)
  expect(ids).toHaveLength(4)
  const cut = { kind: 'harvest' as const, ids }
  const result = transaction({ ...s, stock: { wheat: 93 } }, cut, now)
  expect(result.collected).toHaveLength(4)
  expect(result.state.stock.wheat).toBe(109)
  expect(readyBeds(result.state, now)).toHaveLength(0)
  expect(transaction(result.state, cut, now).collected).toEqual([])
  expect(maximum(result.state, true)).toBe(12)
  expect(maximum(s, true)).toBe(12)
  const trade = (amount: number, buy = true) => transaction(s, { kind: 'trade', buy, amount }, now)
  for (const n of [0, -5, 1.25, NaN, Infinity, 13, Number.MAX_SAFE_INTEGER]) expect(() => trade(n)).toThrow()
  expect(() => trade(1, false)).toThrow()
  expect(transaction(result.state, { kind: 'trade', buy: true, amount: 4 }, now).state.stock.wheat).toBe(113)
  expect(trade(3).state.coins).toBe(76)
  expect(trade(3).state.stock.wheat).toBe(3)
})

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
test('Сбор запускает перелёт и короткий звук, отключение сохраняется', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('apple-meadow.music', 'off')
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer?.duration && this.buffer.duration < 0.5) document.body.dataset.rustle = 'true'
      start.apply(this, args)
    }
    new MutationObserver((records) => {
      if (
        records.some((r) =>
          Array.from(r.addedNodes).some((n) => n instanceof Element && n.matches('.flight')),
        )
      )
        document.body.dataset.flight = 'true'
    }).observe(document, { subtree: true, childList: true })
  })
  await page.goto('/')
  const pin = page.locator('#bed-0')
  await expect(pin).toHaveAttribute('data-x', /\d+/, { timeout: 15000 })
  const { x, y } = await pin.evaluate((el) => ({ x: Number(el.dataset.x), y: Number(el.dataset.y) }))
  await page.touchscreen.tap(x, y)
  await expect(page.locator('body')).toHaveAttribute('data-flight', 'true')
  await expect(page.locator('body')).toHaveAttribute('data-rustle', 'true')
  await page.getByRole('button', { name: 'Настройки' }).tap()
  await page.locator('.audioBtn').tap()
  await expect(page.locator('.audioBtn')).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await page.getByRole('button', { name: 'Настройки' }).tap()
  await expect(page.locator('.audioBtn')).toHaveAttribute('aria-pressed', 'false', { timeout: 15000 })
})
test('Ферма на телефоне. Сбор, рынок, посадка, офлайн-рост и сохранение', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const state = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), saveKey)
  const coins = page.getByTestId('coins')
  const pin = (id: number) => page.locator('#bed-' + id)
  const tap = async (id: number) => {
    const [x, y] = await pin(id).evaluate((el) => [Number(el.dataset.x), Number(el.dataset.y)])
    await page.touchscreen.tap(x, y)
  }
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(coins).toHaveText('100', { timeout: 15000 })
  await expect(pin(0)).toHaveAttribute('data-x', /\d+/)
  await tap(0)
  await expect(pin(0)).toHaveAttribute('data-stage', '0')
  expect((await state()).stock.wheat).toBe(4)
  for (const id of [1, 3, 4]) {
    await tap(id)
    await expect(pin(id)).toHaveAttribute('data-stage', '0')
  }
  expect((await state()).stock.wheat).toBe(16)
  await page.touchscreen.tap(111, 325)
  await expect(page.getByRole('dialog', { name: 'Склад' })).toBeVisible()
  await button('На рынок').tap()
  const input = page.getByRole('textbox', { name: 'Количество' })
  await input.fill('17')
  await expect(page.locator('.market .primary')).toBeDisabled()
  await input.fill('6')
  await button('Продать 6 шт.').tap()
  await expect(coins).toHaveText('130')
  await button('Купить').tap()
  await button('Максимум').tap()
  await expect(input).toHaveValue('16')
  await button('Уменьшить').tap()
  await expect(input).toHaveValue('15')
  await input.fill('2')
  await button('Увеличить').tap()
  await button('Купить 3 шт.').tap()
  await expect(coins).toHaveText('106')
  expect((await state()).stock.wheat).toBe(13)
  await button('Закрыть').tap()
  await page.locator('.overlay').waitFor({ state: 'hidden' })
  await tap(5)
  await button('Посадить за 10').tap()
  await expect(coins).toHaveText('96')
  await expect(pin(5)).toContainText('00:')
  await page.locator('.overlay').waitFor({ state: 'hidden' })
  await tap(5)
  await expect(page.locator('.plotValue')).toContainText('%')
  await button('Закрыть').tap()
  await button('Настройки').tap()
  await button('Выключить звуки').tap()
  const start = (await state()).planted[5]
  await page.clock.setFixedTime(new Date(start + 44500))
  await page.reload()
  await button('Настройки').tap()
  await expect(button('Включить звуки')).toBeVisible({ timeout: 15000 })
  await button('Закрыть').tap()
  await page.locator('.overlay').waitFor({ state: 'hidden' })
  await expect(pin(5)).toContainText('00:16')
  const before = await pin(5).getAttribute('data-x')
  await page.mouse.move(260, 300)
  await page.mouse.wheel(0, -700)
  await expect.poll(() => pin(5).getAttribute('data-x')).not.toBe(before)
  await expect(pin(5)).toHaveAttribute('data-mode', 'full')
  await button('Вернуть исходный вид').tap()
  await expect(pin(5)).toHaveAttribute('data-x', before!)
  await page.clock.setFixedTime(new Date(start + 61000))
  await page.reload()
  await expect(pin(5)).toHaveAttribute('data-x', /\d+/, { timeout: 15000 })
  await expect(pin(5)).toContainText('Готово!')
  await tap(5)
  await expect(pin(5)).toHaveAttribute('data-stage', '0')
  expect((await state()).stock.wheat).toBe(17)
  expect((await state()).coins).toBe(96)
  expect(errors).toEqual([])
})

test('Запасы свыше 100 и недостаточный баланс на карте', async ({ page }) => {
  const s = initialState()
  s.coins = 4
  s.stock.wheat = 100
  await page.addInitScript(({ key, s }) => localStorage.setItem(key, JSON.stringify(s)), { key: saveKey, s })
  await page.goto('/')
  const hit = async (id: number) => {
    const pin = page.locator('#bed-' + id)
    await expect(pin).toHaveAttribute('data-x', /\d+/, { timeout: 15000 })
    const { x, y } = await pin.evaluate((el) => ({ x: Number(el.dataset.x), y: Number(el.dataset.y) }))
    await page.touchscreen.tap(x, y)
  }
  await hit(0)
  await expect(page.locator('#bed-0')).toHaveAttribute('data-stage', '0')
  await page.touchscreen.tap(111, 325)
  await expect(page.locator('.stock')).toContainText('104')
  await page.locator('.close').tap()
  await page.locator('.overlay').waitFor({ state: 'hidden' })
  await hit(5)
  await expect(page.getByRole('button', { name: 'Недостаточно монет' })).toBeDisabled()
  await page.getByRole('button', { name: 'Закрыть' }).tap()
  await page.getByRole('button', { name: 'Рынок', exact: true }).tap()
  await expect(page.locator('.market .primary')).toBeDisabled()
})

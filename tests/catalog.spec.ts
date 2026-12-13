import { test, expect } from '@playwright/test'
import { saveKey } from '../src/game/session'

test.use({ viewport: { width: 360, height: 720 }, hasTouch: true, isMobile: true })

test('Каталоги, переходы и отключённые покупки не меняют ферму', async ({ page }) => {
  const btn = (name: string) => page.getByRole('button', { name, exact: true })
  const close = async () => {
    await btn('Закрыть').tap()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
  }
  const saved = () => page.evaluate((key) => localStorage.getItem(key), saveKey)
  await page.goto('/')
  await expect(page.getByTestId('crystals')).toHaveText('0', { timeout: 15000 })
  const original = await saved()
  await expect(page.locator('.actions button')).toHaveText(['Рынок', 'Друзья', 'Заказы', 'Стройка'])
  await btn('Стройка').tap()
  await expect(page.locator('.catalogGrid button')).toHaveCount(6)
  for (const name of [
    'Производство',
    'Ферма и грядки',
    'Животные',
    'Декорации',
    'Питомцы',
    'Инвентарь построек',
  ]) {
    await btn(name).tap()
    await expect(page.getByRole('dialog', { name })).toBeVisible()
    if (name === 'Инвентарь построек') await expect(page.locator('.soon')).toContainText('Пока пусто')
    else {
      await expect(page.locator('.facts').first()).toHaveText(/\d+.*(мин|с)/)
      await expect(page.locator('.requirement').first()).toHaveText(/уровень \d/i)
    }
    await btn('Назад к категориям').tap()
  }
  await close()
  await btn('Магазин монет').tap()
  await expect(btn('Монеты')).toHaveAttribute('aria-pressed', 'true')
  for (const name of ['Кристаллы', 'Монеты', 'Наборы', 'Премиум']) {
    await btn(name).tap()
    await expect(page.locator('.pay:disabled')).toHaveCount(2)
    await expect(page.locator('.pay').first()).toContainText('Telegram Stars')
  }
  await close()
  await btn('Специальные предложения').tap()
  await expect(page.locator('.pay:disabled')).toHaveCount(2)
  await close()
  for (const name of ['Почта', 'Задания', 'Друзья', 'Заказы', 'Достижения']) {
    await btn(name).tap()
    await expect(page.getByRole('dialog', { name })).toContainText('В разработке')
    await close()
  }
  expect(await saved()).toBe(original)
})

test('Прокрутка в меню и касание фона не затрагивают карту', async ({ page }) => {
  await page.goto('/')
  const bed = page.locator('#bed-0')
  await expect(bed).toHaveAttribute('data-x', /\d+/, { timeout: 15000 })
  const [x, y] = await bed.evaluate((el) => [Number(el.dataset.x), Number(el.dataset.y)])
  await page.getByRole('button', { name: 'Стройка' }).tap()
  await page.mouse.move(8, 50)
  await page.mouse.wheel(0, -550)
  await expect(page.locator('.mapControls')).toHaveAttribute('inert', '')
  await page.touchscreen.tap(8, 50)
  await page.locator('.overlay').waitFor({ state: 'hidden' })
  await expect(bed).toHaveAttribute('data-x', String(x))
  const empty = page.locator('#bed-5')
  const [u, v] = await empty.evaluate((el) => [Number(el.dataset.x), Number(el.dataset.y)])
  await page.touchscreen.tap(u, v)
  await expect(page.locator('.field')).toBeVisible()
  await page.touchscreen.tap(x, y)
  await page.locator('.overlay').waitFor({ state: 'hidden' })
  await expect(bed).toHaveAttribute('data-stage', '5')
  await expect(page.getByTestId('xp')).toHaveText('0 / 50')
})

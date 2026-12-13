import { test, expect } from '@playwright/test'
import { HerdPath } from '../src/world/animals'

test('Маршрут оставляет место для поворота и четырёх состояний', () => {
  const cow = new HerdPath()
  const seen = new Set<string>()
  let min = Infinity,
    largestStep = 0
  for (let i = 0; i < 60 * 240; i++) {
    const x = cow.x,
      z = cow.z
    cow.update(1 / 60)
    seen.add(cow.state)
    largestStep = Math.max(largestStep, Math.hypot(x - cow.x, z - cow.z))
    for (const [offset, radius] of [
      [0.98, 0.52],
      [-0.44, 0.55],
      [0, 0.58],
    ]) {
      const a = cow.x + Math.sin(cow.yaw) * offset,
        b = cow.z + Math.cos(cow.yaw) * offset
      min = Math.min(min, a - 3.92 - radius, 9.37 - a - radius, b + 3.34 - radius, 1.08 - b - radius)
      for (const [cx, cz, r] of [
        [4.62, -2.45, 0.56],
        [5.49, -2.5, 0.56],
        [8.49, 0.47, 0.56],
        [8.44, -2.47, 0.38],
      ]) {
        min = Math.min(min, Math.hypot(a - cx, b - cz) - radius - r)
      }
    }
  }
  expect(min).toBeGreaterThan(0)
  expect(largestStep).toBeLessThan(0.011)
  expect([...seen].sort()).toEqual(['Eat', 'Idle', 'Rest', 'Walk'])
})

test('Живая сцена, нажатие, пауза и возобновление', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const clear = gl.clear
    gl.clear = function (mask) {
      if (mask & this.COLOR_BUFFER_BIT && this.canvas instanceof HTMLCanvasElement) {
        const dataset = this.canvas.dataset
        dataset.frames = String(Number(dataset.frames || 0) + 1)
      }
      clear.call(this, mask)
    }
  })
  await page.setViewportSize({ width: 1080, height: 640 })
  await page.goto('/')
  const reset = page.getByRole('button', { name: 'Вернуть исходный вид' })
  await expect(reset).toBeVisible({ timeout: 15000 })
  const frames = async () => Number(await page.locator('canvas').getAttribute('data-frames'))
  const sample = async (x: number, y: number, width: number, height: number) =>
    page.screenshot({ clip: { x, y, width, height } })
  const blades = await sample(72, 134, 147, 98)
  const door = await sample(336, 183, 68, 61)
  await page.mouse.click(367, 190)
  await expect(page.getByRole('dialog', { name: 'Склад' })).toBeVisible()
  await page.getByRole('button', { name: 'Закрыть' }).click()
  await page.waitForTimeout(650)
  expect((await sample(336, 183, 68, 61)).equals(door)).toBeFalsy()
  expect((await sample(72, 134, 147, 98)).equals(blades)).toBeFalsy()
  const n = await frames(),
    t = Date.now()
  await page.waitForTimeout(2300)
  const rate = (((await frames()) - n) * 1000) / (Date.now() - t)
  console.log('Chrome 1080x640 frames/s', rate.toFixed(1))
  expect(rate).toBeGreaterThan(0)
  const box = (await reset.boundingBox())!
  await page.mouse.move(box.x + 22, box.y + 22)
  await page.mouse.down()
  await page.waitForTimeout(170)
  expect((await reset.boundingBox())!.width).toBeLessThan(box.width)
  await page.mouse.up()
  const hidden = (value: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }, value)
  await hidden(true)
  const before = await frames()
  await page.waitForTimeout(250)
  expect(await frames()).toBe(before)
  await hidden(false)
  await expect.poll(frames).toBeGreaterThan(before)
  expect(errors).toEqual([])
})

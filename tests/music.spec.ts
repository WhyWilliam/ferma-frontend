import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
test('Музыка запускается касанием, повторяется и запоминает отключение', async ({ page }) => {
  // Sample the signal leaving the music gain, without replacing the audio source.
  await page.addInitScript(() => {
    const createGain = AudioContext.prototype.createGain
    AudioContext.prototype.createGain = function () {
      const node = createGain.call(this)
      const meter = this.createAnalyser()
      node.connect(meter)
      Object.assign(window, {
        level() {
          const data = new Float32Array(meter.fftSize)
          meter.getFloatTimeDomainData(data)
          return Math.max(...data.map(Math.abs))
        },
      })
      return node
    }
  })
  await page.goto('/')
  const off = page.getByRole('button', { name: 'Выключить музыку' })
  const on = page.getByRole('button', { name: 'Включить музыку' })
  const track = page.locator('audio')
  const paused = () => track.evaluate((a: HTMLAudioElement) => a.paused)
  const time = () => track.evaluate((a: HTMLAudioElement) => a.currentTime)
  const level = () => page.evaluate(() => (window as Window & { level?: () => number }).level?.() ?? 0)
  const settings = page.getByRole('button', { name: 'Настройки' })
  await expect(settings).toBeVisible({ timeout: 15000 })
  expect(await paused()).toBe(true)
  await page.touchscreen.tap(182, 152)
  await expect.poll(time).toBeGreaterThan(0.1)
  await expect.poll(level).toBeGreaterThan(0.002)
  await track.evaluate((a: HTMLAudioElement) => {
    a.currentTime = a.duration - 0.3
  })
  await expect.poll(time).toBeLessThan(3)
  await settings.tap()
  await off.tap()
  expect(await paused()).toBe(true)
  await page.touchscreen.tap(165, 170)
  expect(await paused()).toBe(true)
  await page.reload()
  await settings.tap({ timeout: 15000 })
  await expect(on).toBeVisible({ timeout: 15000 })
  await page.getByRole('button', { name: 'Закрыть' }).tap()
  await page.locator('.overlay').waitFor({ state: 'hidden' })
  await page.touchscreen.tap(150, 180)
  await settings.tap()
  expect(await paused()).toBe(true)
  await on.tap()
  await expect.poll(level).toBeGreaterThan(0.002)
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  expect(await paused()).toBe(true)
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await expect.poll(paused).toBe(false)
  await off.tap()
  expect(await paused()).toBe(true)
})

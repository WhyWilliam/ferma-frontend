import { test, expect, type Page } from '@playwright/test'

async function open(page: Page) {
  // Freeze only ambient motion for pixel-exact camera comparisons.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('response', (resp) => {
    if (!resp.ok()) errors.push(resp.url())
  })
  await page.goto('/')
  const reset = page.getByRole('button', { name: 'Вернуть исходный вид' })
  await expect(reset).toBeVisible({ timeout: 20000 })
  // Canvas screenshots include the overlay. Exclude its gradient dithering from scene comparisons.
  const snap = () => page.locator('canvas').screenshot({ style: 'button,.hud {visibility:hidden!important}' })
  const original = await snap()
  expect(original.length).toBeGreaterThan(50000)
  async function settled() {
    // The camera renders only while moving. Wait until two captures agree.
    await page.waitForTimeout(540)
    let last = await snap()
    await expect
      .poll(
        async () => {
          const next = await snap(),
            same = next.equals(last)
          last = next
          return same
        },
        { timeout: 10000 },
      )
      .toBe(true)
    return last
  }
  async function home() {
    await reset.click()
    expect((await settled()).equals(original)).toBeTruthy()
    expect(errors).toEqual([])
  }
  return { original, reset, settled, home }
}

test('Обзор, порог перетаскивания, границы, колесо и возврат', async ({ page }) => {
  await page.setViewportSize({ width: 1152, height: 680 })
  const { original, reset, settled, home } = await open(page)
  const position = await reset.boundingBox()
  async function drag(fromX: number, fromY: number, x: number, y: number) {
    await page.mouse.move(fromX, fromY)
    await page.mouse.down()
    await page.mouse.move(x, y, { steps: 3 })
    await page.mouse.up()
    return settled()
  }
  // Test taps on a path, since the wheat now responds to taps.
  expect((await drag(597, 308, 600, 310)).equals(original)).toBeTruthy()
  const moved = await drag(500, 340, 711, 391)
  expect(moved.equals(original)).toBeFalsy()
  await expect(page.locator('.actions .harvest')).toHaveText('Собрать 4')
  const limit = await drag(85, 115, 1020, 650)
  expect(limit.equals(moved)).toBeFalsy()
  expect((await drag(85, 115, 1020, 650)).equals(limit)).toBeTruthy()
  await home()
  await page.mouse.move(576, 340)
  await page.mouse.wheel(0, -1500)
  const zoom = await settled()
  expect(zoom.equals(original)).toBeFalsy()
  await page.mouse.wheel(0, -1500)
  expect((await settled()).equals(zoom)).toBeTruthy()
  await page.mouse.wheel(0, 2000)
  const far = await settled()
  expect(far.equals(original) || far.equals(zoom)).toBeFalsy()
  expect(await reset.boundingBox()).toEqual(position)
  await home()
})

test('Один палец, щипок и поворот экрана', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  const { original, settled, reset, home } = await open(page)
  const session = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchEnd' | 'touchMove', ...x: number[]) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x.map((value, id) => ({ x: value, y: 410, id })),
    })
  await page.setViewportSize({ width: 844, height: 390 })
  await settled()
  await page.setViewportSize({ width: 390, height: 844 })
  expect((await settled()).equals(original)).toBeTruthy()
  await touch('touchStart', 90)
  await touch('touchMove', 230)
  await touch('touchEnd')
  expect((await settled()).equals(original)).toBeFalsy()
  await home()
  await touch('touchStart', 140, 250)
  await touch('touchMove', 60, 330)
  await touch('touchEnd')
  expect((await settled()).equals(original)).toBeFalsy()
  await home()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(reset).toBeInViewport()
  await expect(page.locator('canvas')).toHaveCSS('width', '844px')
  expect((await settled()).length).toBeGreaterThan(50000)
  await page.setViewportSize({ width: 390, height: 844 })
  await home()
  await page.close()
})

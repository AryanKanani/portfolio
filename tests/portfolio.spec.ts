import { test, expect, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
const titles = [
  'About',
  'Projects',
  'Skills',
  'Experience',
  'Education',
  'Achievements',
  'Contact',
]
async function open(page: Page) {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
}
test('prerendered document contains the complete portfolio without JavaScript', async ({
  request,
}) => {
  const html = await (await request.get('/')).text()
  for (const title of titles)
    expect(html).toContain('id="' + title.toLowerCase() + '"')
  expect(html).toContain('property="og:title"')
  expect(html).not.toContain('<!--portfolio-->')
})
for (const [width, height] of [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
]) {
  test('responsive layout at ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme })
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await expect(page.locator('canvas')).toHaveCount(0)
      if (width === 1440 || width === 390) {
        await mkdir('test-results/screenshots', { recursive: true })
        await page.screenshot({
          path: 'test-results/screenshots/' + width + '-' + theme + '.png',
          fullPage: true,
        })
      }
    }
  })
}
test('theme, keyboard, mobile navigation, skills and top link', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await open(page)
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const menu = page.getByRole('button', { name: 'Open navigation' })
  await menu.click()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page
    .getByRole('navigation', { name: 'All sections' })
    .getByText('Skills')
    .click()
  await expect(page).toHaveURL(/#skills$/)
  const python = page.getByRole('button', { name: 'Python', exact: true })
  await python.click()
  await expect(python).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(page.getByRole('link', { name: /resume/i })).toHaveCount(0)
  await expect(
    page.getByRole('link', { name: 'View projects' }),
  ).toHaveAttribute('href', '#projects')
  for (const href of await page
    .locator('a[href^="#"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href')!))) {
    expect(await page.locator(href).count()).toBe(1)
  }
  await expect(page.locator('.hero-actions .link').first()).toHaveAttribute(
    'href',
    'https://github.com/AryanKanani',
  )
})
test('WebGL initialization failure keeps the illustrated static card and professional links', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type.includes('webgl')
          ? null
          : Reflect.apply(get, this, [type, ...args])
      },
    })
  })
  await open(page)
  await page.waitForTimeout(1900)
  await expect(page.locator('.still-badge')).toBeVisible()
  await expect(page.getByRole('link', { name: 'View projects' })).toBeVisible()
})
for (const touch of [false, true]) {
  test(
    (touch ? 'touch' : 'mouse') + ' drag, release and settle',
    async ({ browser }) => {
      const context = await browser.newContext({
        viewport: touch
          ? { width: 390, height: 844 }
          : { width: 1366, height: 900 },
        hasTouch: touch,
      })
      const page = await context.newPage()
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('http://127.0.0.1:4173')
      if (touch) await page.getByRole('button', { name: 'Try the 3D card' }).tap()
      await expect(page.getByText('Drag to interact')).toBeVisible({
        timeout: 30000,
      })
      const card = page.locator('.drag-area')
      await card.scrollIntoViewIfNeeded()
      const before = (await card.boundingBox())!
      const x = before.x + before.width / 2,
        y = before.y + before.height / 2
      const cdp = await context.newCDPSession(page)
      if (touch)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x, y }],
        })
      else {
        await page.mouse.move(x, y)
        await page.mouse.down()
      }
      await expect(card).toHaveAttribute('data-dragging', 'true')
      for (let i = 1; i <= 6; i++) {
        if (touch)
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: x + i * 10, y: y - i * 4 }],
          })
        else await page.mouse.move(x + i * 10, y - i * 4)
        await page.waitForTimeout(70)
      }
      await expect
        .poll(async () => Math.abs((await card.boundingBox())!.x - before.x))
        .toBeGreaterThan(10)
      if (touch)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        })
      else await page.mouse.up()
      await expect(card).not.toHaveAttribute('data-dragging', 'true')
      await page.waitForTimeout(3000)
      const resting = (await card.boundingBox())!
      await page.waitForTimeout(400)
      expect(Math.abs((await card.boundingBox())!.x - resting.x)).toBeLessThan(
        9,
      )
      await mkdir('test-results/screenshots', { recursive: true })
      await page.screenshot({
        path:
          'test-results/screenshots/' +
          (touch ? 'touch' : 'desktop') +
          '-live.png',
      })
      await page
        .locator('canvas')
        .evaluate((canvas) =>
          (canvas as HTMLCanvasElement)
            .getContext('webgl2')
            ?.getExtension('WEBGL_lose_context')
            ?.loseContext(),
        )
      await expect(page.locator('.still-badge')).toBeVisible()
      expect(errors).toEqual([])
      await context.close()
    },
  )
}

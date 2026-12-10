import { test, expect, chromium, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
const titles = [
  'About',
  'Projects',
  'Skills',
  'Experience',
  'Activities',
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
  expect(html).toContain('28.57 dB PSNR and 0.787 SSIM')
  expect(html).toContain('integrating AI/ML into practical applications')
  expect(html).not.toContain('id="education"')
  expect(html).toContain('Pratibha Foundation')
  expect(html).toContain('Jun to Dec 2026')
  expect(html).toContain('Dec 2025 to Jan 2026')
  expect(html).toContain('Jul 2025 to Jan 2026')
  expect(html).not.toMatch(/AK · ML|TinyML|Edge AI/i)
  expect(html).not.toContain('Sample technologies')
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
      await expect(page.locator('.nav')).not.toContainText('Aryan Kanani')
      await expect(page.locator('.hero .position')).toHaveText('Third Year ICT Undergraduate')
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await expect(page.locator('canvas')).toHaveCount(0)
      const activityIcons = await page.locator('#activities .entry > svg').evaluateAll(
        (icons) => icons.map((icon) => {
          const { width, height } = icon.getBoundingClientRect()
          return [width, height]
        }),
      )
      expect(activityIcons).toEqual([[24, 24], [24, 24]])
      const dates = await page.locator('#activities .entry > span').evaluateAll(
        (nodes) => nodes.map((node) => {
          const range = document.createRange()
          range.selectNodeContents(node)
          return { lines: range.getClientRects().length, left: node.getBoundingClientRect().left }
        }),
      )
      expect(dates.map((date) => date.lines)).toEqual([1, 1])
      expect(dates[0].left).toBeCloseTo(dates[1].left, 0)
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
    .getByText('Leadership & Activities')
    .click()
  await expect(page).toHaveURL(/#activities$/)
  const python = page.locator('#skills').getByRole('listitem').filter({ hasText: /^Python$/ })
  await expect(python.getByText('Python', { exact: true })).toBeVisible()
  await expect(python.locator('svg')).toBeVisible()
  const skillGroups = page.locator('#skills')
  for (const [group, skills] of [
    ['Programming & Query Languages', ['Python', 'C++', 'C', 'SQL']],
    ['Frameworks & Libraries', ['React.js', 'FastAPI', 'Tailwind CSS', 'TensorFlow', 'PyTorch', 'NumPy', 'pandas', 'scikit-learn', 'Matplotlib']],
    ['Cloud & Databases', ['PostgreSQL', 'Supabase', 'Vercel']],
    ['Developer Tools', ['Git', 'GitHub', 'VS Code', 'Postman', 'Linux', 'pytest', 'AutoCAD']],
  ] as const) {
    await expect(skillGroups.getByRole('list', { name: group }).getByRole('listitem')).toHaveText([...skills])
  }
  await expect(skillGroups.getByRole('list')).toHaveCount(4)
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
  await expect(page.locator('#contact').getByRole('link', { name: 'LinkedIn' }))
    .toHaveAttribute('href', 'https://in.linkedin.com/in/aryan-kanani-96108a31b')
  const projects = page.locator('#projects').getByRole('link', { name: 'Source code' })
  await expect(projects.nth(0)).toHaveAttribute('href', 'https://github.com/DHR2206/Pixel_Alchemists_PS01')
  await expect(projects.nth(1)).toHaveAttribute('href', 'https://github.com/AryanKanani/FlightBase')
})
test('opens the real PDF in a separate tab', async ({ baseURL }) => {
  // Use Chromium's full browser so the built-in PDF viewer is available.
  const browser = await chromium.launch({ channel: 'chromium' })
  try {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    })
    await open(page)
    const cv = page.getByRole('link', { name: 'View CV' })
    const cvUrl = new URL((await cv.getAttribute('href'))!, page.url()).href
    const response = await page.request.get(cvUrl)
    expect(response.headers()['content-type']).toContain('application/pdf')
    expect(response.headers()['content-disposition'] ?? '').not.toContain('attachment')
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-')
    const [popup] = await Promise.all([page.waitForEvent('popup'), cv.click()])
    await expect(popup).toHaveURL(cvUrl)
  } finally {
    await browser.close()
  }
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
for (const [width, height, touch, colorScheme] of [
  [1366, 900, false, 'light'], [844, 390, false, 'dark'],
  [390, 844, true, 'dark'], [320, 568, true, 'light'],
] as const) {
  test(
    colorScheme + ' ' + width + 'px drag, release and settle',
    async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width, height },
        colorScheme,
        hasTouch: touch,
        deviceScaleFactor: width === 390 ? 2 : 1,
      })
      const page = await context.newPage()
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('http://127.0.0.1:4173')
      if (touch) await page.getByRole('button', { name: 'Try the 3D card' }).tap()
      await expect(page.locator('.still-badge')).toBeHidden({
        timeout: 30000,
      })
      await expect(page.locator('.still-badge svg text', { hasText: 'BTECH UNDERGRAD' })).toHaveCount(1)
      const card = page.locator('.drag-area')
      const handoff = await card.evaluate((node) => {
        const rest = node.closest('.badge-stage')!
          .querySelector('.still-badge')!.getBoundingClientRect()
        const live = node.getBoundingClientRect()
        return Math.max(
          Math.abs(live.x - rest.x),
          Math.abs(live.y - rest.y),
          Math.abs(live.width - rest.width),
          Math.abs(live.height - rest.height),
        )
      })
      expect(handoff).toBeLessThanOrEqual(3)
      if (width === 390) {
        expect(await page.locator('.live-scene canvas').evaluate((node) => {
          const canvas = node as HTMLCanvasElement
          return canvas.width / canvas.clientWidth
        })).toBeCloseTo(2, 1)
      }
      await card.scrollIntoViewIfNeeded()
      expect(await page.title()).not.toContain('\u2014')
      expect(await page.locator('body').innerText()).not.toContain('\u2014')
      const bounds = await page.evaluateHandle(() => {
        const result = { clipped: false, overflow: false, edge: '' }
        const sample = () => {
          const card = document.querySelector('.drag-area')
          const canvas = document.querySelector('canvas')
          if (!card || !canvas) return
          const r = card.getBoundingClientRect(), c = canvas.getBoundingClientRect()
          result.clipped ||= r.left < c.left - 1 || r.right > c.right + 1 || r.bottom > c.bottom + 1 || r.top < c.top - 1
          if (result.clipped && !result.edge) result.edge = JSON.stringify([r.toJSON(), c.toJSON()])
          result.overflow ||= document.documentElement.scrollWidth > innerWidth
          requestAnimationFrame(sample)
        }
        sample()
        return result
      })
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
      for (const dx of [-width, width]) {
        const point = { x: Math.max(2, Math.min(width - 2, x + dx)), y: Math.max(2, y - 120) }
        if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] })
        else await page.mouse.move(point.x, point.y)
        await page.waitForTimeout(450)
      }
      if (touch)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        })
      else await page.mouse.up()
      await expect(card).not.toHaveAttribute('data-dragging', 'true')
      await page.waitForTimeout(3000)
      expect(await bounds.jsonValue()).toEqual({ clipped: false, overflow: false, edge: '' })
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

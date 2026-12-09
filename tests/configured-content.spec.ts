import { test, expect } from '@playwright/test'
import { createServer, type ViteDevServer } from 'vite'
let server: ViteDevServer
let origin: string
test.beforeAll(async () => {
  const entry = '/test-configured-portfolio.js'
  server = await createServer({
    configFile: false,
    cacheDir: 'node_modules/.vite-fixture',
    optimizeDeps: {
      include: [
        'react',
        'react-dom/client',
        'react/jsx-runtime',
        'lucide-react',
        'simple-icons',
      ],
    },
    server: { host: '127.0.0.1', port: 0, hmr: false },
    appType: 'custom',
    plugins: [
      {
        name: 'test-content',
        resolveId(id) {
          if (id === entry) return id
        },
        load(id) {
          if (id === entry)
            return `
      import React from 'react'
      import {createRoot} from 'react-dom/client'
      import {portfolio} from '/src/config/portfolio.ts'
      import {App} from '/src/App.tsx'
      Object.assign(portfolio,{email:'student@example.org',resume:'resume/profile.pdf',linkedin:'https://www.linkedin.com/in/example'})
      createRoot(document.getElementById('root')).render(React.createElement(App))
    `
        },
      },
    ],
  })
  server.middlewares.use('/fixture', (_request, response) => {
    response.setHeader('Content-Type', 'text/html')
    response.end(
      '<!DOCTYPE html><html><body><div id="root"></div><script type="module" src="' +
        entry +
        '"></script></body></html>',
    )
  })
  await server.listen()
  origin = server.resolvedUrls!.local[0]
})
test.afterAll(async () => {
  await server?.close()
})
test('configured contact, clipboard success and failure, and resume links', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(origin + 'fixture')
  await expect(page.getByRole('link', { name: 'View resume' })).toHaveAttribute(
    'href',
    './resume/profile.pdf',
  )
  await expect(
    page.getByRole('link', { name: 'student@example.org' }),
  ).toHaveAttribute('href', 'mailto:student@example.org')
  await expect(
    page.getByRole('link', { name: 'LinkedIn' }).first(),
  ).toHaveAttribute('href', 'https://www.linkedin.com/in/example')
  await page.getByRole('button', { name: 'Copy email address' }).click()
  await expect(page.getByRole('status')).toHaveText('Email copied.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'student@example.org',
  )
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(Error('denied')) },
    }),
  )
  await page.getByRole('button', { name: 'Copy email address' }).click()
  await expect(page.getByRole('status')).toContainText('Select and copy')
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(
    'student@example.org',
  )
})

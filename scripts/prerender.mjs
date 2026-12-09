import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})
const escape = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
try {
  const { App } = await server.ssrLoadModule('/src/App.tsx')
  const { portfolio } = await server.ssrLoadModule('/src/config/portfolio.ts')
  const { seo } = portfolio
  const fields = [
    ['name', 'description', seo.description],
    ['property', 'og:type', 'website'],
    ['property', 'og:title', seo.title],
    ['property', 'og:description', seo.description],
    [
      'name',
      'twitter:card',
      seo.socialImage ? 'summary_large_image' : 'summary',
    ],
    ['name', 'twitter:title', seo.title],
    ['name', 'twitter:description', seo.description],
  ]
  let canonical = ''
  if (seo.canonical) {
    const url = new URL(seo.canonical)
    if (url.protocol !== 'https:')
      throw Error('Use an absolute HTTPS canonical URL')
    canonical = url.href
    fields.push(['property', 'og:url', canonical])
  }
  if (seo.socialImage && canonical) {
    const image = new URL(seo.socialImage, canonical).href
    fields.push(
      ['property', 'og:image', image],
      ['name', 'twitter:image', image],
    )
  }
  const metadata = fields
    .map(
      ([attribute, key, value]) =>
        '<meta ' +
        attribute +
        '="' +
        key +
        '" content="' +
        escape(value) +
        '"/>',
    )
    .join('\n')
  let html = await readFile('dist/index.html', 'utf8')
  html = html
    .replace(
      '<title>Portfolio</title>',
      '<title>' + escape(seo.title) + '</title>',
    )
    .replace(
      '<!--metadata-->',
      () =>
        metadata +
        (canonical
          ? '\n<link rel="canonical" href="' + escape(canonical) + '"/>'
          : ''),
    )
    .replace('<!--portfolio-->', () => renderToString(createElement(App)))
  await writeFile('dist/index.html', html)
  let robots = 'User-agent: *\nAllow: /\n'
  if (canonical) {
    await writeFile(
      'dist/sitemap.xml',
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
        escape(canonical) +
        '</loc></url></urlset>',
    )
    robots += 'Sitemap: ' + new URL('sitemap.xml', canonical).href + '\n'
  }
  await writeFile('dist/robots.txt', robots)
  await mkdir('dist/licenses', { recursive: true })
  for (const family of [
    '@fontsource-variable/space-grotesk',
    '@fontsource-variable/inter',
    '@fontsource/ibm-plex-mono',
  ]) {
    await copyFile(
      'node_modules/' + family + '/LICENSE',
      'dist/licenses/' + family.split('/')[1] + '.txt',
    )
  }
} finally {
  await server.close()
}

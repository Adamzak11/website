/**
 * Renders the twin's own stills. Used for the gallery, the social preview and the no-WebGL fallback.
 *   npm run dev            (in one terminal)
 *   npm run stills -- [--url http://localhost:5173] [--out public/renders] [--views hero,nadir] [--time day] [--quality high] [--size 1600x1000]
 * Needs Playwright with Chromium on the machine; it is not a dependency of the site.
 */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d }
const url = arg('url', 'http://localhost:5173')
const out = arg('out', 'public/renders')
const views = arg('views', 'hero').split(',')
const time = arg('time', 'day')
const quality = arg('quality', 'high')
const format = arg('format', 'webp')
const evidence = process.argv.includes('--evidence')
const [w, h] = arg('size', '1600x1000').split('x').map(Number)
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /shader|program/i.test(m.text()))) console.log(`[${m.type()}]`, m.text().slice(0, 1200)) })
page.on('pageerror', (e) => console.log('[pageerror]', e.message))
const t0 = Date.now()
await page.goto(`${url}/?shot=${views[0]}&time=${time}&quality=${quality}${evidence ? '&evidence' : ''}`)
await page.waitForSelector('#shot[data-ready="1"]', { timeout: 280000 })
console.log(`scene ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`)
for (const spec of views) {
  const [v, t = time] = spec.split('@')
  await page.evaluate(([a, b, c]) => window.twinShot(a, b, c), [v, t, evidence])
  await page.waitForTimeout(400)
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))))
  const name = t === time ? v : `${v}-${t}`
  const buf = await page.screenshot({ type: 'png', timeout: 120000 })
  if (format === 'png') { const { writeFileSync } = await import('node:fs'); writeFileSync(`${out}/${name}.png`, buf) }
  else {
    // encode with the browser itself so no image library is needed
    const b64 = await page.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode()
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
      c.getContext('2d').drawImage(img, 0, 0)
      return c.toDataURL('image/webp', 0.84).split(',')[1]
    }, `data:image/png;base64,${buf.toString('base64')}`)
    const { writeFileSync } = await import('node:fs')
    writeFileSync(`${out}/${name}.webp`, Buffer.from(b64, 'base64'))
  }
  console.log(`${name} ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}
await browser.close()

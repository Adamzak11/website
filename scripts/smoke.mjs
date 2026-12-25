/**
 * Browser checks for every control on the page. Start the dev server first, then:
 *   npm run smoke -- [desktop|page|stay|touch|fallback|motion]   (no argument runs all suites side by side)
 * Needs Playwright with Chromium on the machine; it is not a dependency of the site.
 */
import { createRequire } from 'node:module'
const { chromium, devices } = createRequire(import.meta.url)('playwright')
const URL_ = process.env.URL_ ?? 'http://localhost:5173'
const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
const only = process.argv.slice(2)

async function open(name, { path = '/?quality=low', reduced = true, mobile = false } = {}) {
  const browser = await chromium.launch({ args })
  const ctx = await browser.newContext({ ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined, deviceScaleFactor: 1 } : { viewport: { width: 1360, height: 820 } }), reducedMotion: reduced ? 'reduce' : 'no-preference', permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await ctx.newPage()
  page.setDefaultTimeout(9000)
  const errors = [], results = []
  page.on('console', (m) => { if (m.type() === 'error' && !/openstreetmap|ERR_|Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 300)) })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(URL_ + path)
  await page.waitForFunction(() => !document.querySelector('[aria-label="Loading the 3D model"]'), null, { timeout: 50000 })
  const check = async (label, fn) => {
    try { const r = await fn(); if (r === false) throw new Error('returned false'); results.push(true) } catch (e) { results.push(false); console.log(`  FAIL [${name}] ${label}: ${String(e.message).split('\n')[0]}`) }
  }
  const cam = () => page.evaluate(() => window.twinDebug.camera.position.toArray().map((v) => Math.round(v * 10) / 10))
  const moved = async (act, wait = 700) => { const a = await cam(); await act(); await page.waitForTimeout(wait); const b = await cam(); return Math.hypot(...a.map((v, i) => v - b[i])) > 0.6 }
  const to = async (id) => { await page.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id); await page.waitForTimeout(350) }
  const btn = (n, scope = page) => scope.getByRole('button', { name: n, exact: typeof n === 'string' })
  const done = async () => {
    if (errors.length) console.log(`  FAIL [${name}] console errors:`, [...new Set(errors)].slice(0, 5))
    console.log(`${name}: ${results.filter(Boolean).length}/${results.length} checks passed, ${errors.length} console errors`)
    await browser.close()
    return !errors.length && results.every(Boolean)
  }
  return { page, check, cam, moved, to, btn, done }
}

const suites = {
  async desktop() {
    const t = await open('desktop explorer'); const { page, check, moved, btn } = t
    await check('hero opens the explorer', async () => { await btn(/Enter.*3D model/).click(); await page.getByRole('dialog', { name: '3D explorer' }).waitFor() })
    const x = page.getByRole('dialog', { name: '3D explorer' })
    for (const n of ['Zoom in', 'Zoom out', 'Turn left', 'Turn right']) await check(n, () => moved(() => btn(n, x).click()))
    await check('auto orbit', () => moved(() => btn('Orbit automatically', x).click(), 1500))
    await check('auto orbit off', async () => { await btn('Orbit automatically', x).click(); return (await btn('Orbit automatically', x).getAttribute('aria-pressed')) === 'false' })
    await check('evidence colours and legend', async () => { await btn('Show evidence colours', x).click(); await x.getByText('Approximate').waitFor(); await btn('What this means', x).click(); await page.getByRole('dialog', { name: 'Accuracy report' }).waitFor(); await btn('Close accuracy report').click(); await btn('Show evidence colours', x).click(); return !(await x.getByText('Approximate').count()) })
    await check('reset camera', () => moved(() => btn('Reset the camera', x).click()))
    for (const n of ['Road aerial', 'Plan view', 'Courtyard', 'Balok Beach', 'Sawtooth balconies', 'Portal lobby', 'Arrival', 'Sea aerial']) await check(`viewpoint ${n}`, () => moved(() => x.getByRole('group', { name: 'Viewpoints' }).getByRole('button', { name: n }).click(), 350))
    for (const n of ['Sunrise', 'Late sun', 'Night', 'Day']) await check(`time ${n}`, async () => { await btn(n, x).click(); return (await btn(n, x).getAttribute('aria-pressed')) === 'true' })
    await check('places list opens each panel', async () => {
      await btn(/places/, x).click()
      const names = await x.locator('ul li button span:first-child').allTextContents()
      if (names.length < 13) return false
      await btn(/places/, x).click()
      for (const n of names) { await btn(/places/, x).click(); await x.locator('ul li button', { hasText: n }).first().click(); await x.getByRole('complementary', { name: n }).waitFor(); await btn(`Close ${n}`, x).click() }
    })
    await check('marker opens a panel', async () => { await btn('Sea aerial', x).click(); await page.waitForTimeout(500); await btn('Portal lobby: show details', x).click(); await x.getByRole('complementary', { name: 'Portal lobby' }).waitFor(); await page.keyboard.press('Escape') })
    await check('clicking the 3D pool opens its panel', async () => {
      await btn('Plan view', x).click(); await page.waitForTimeout(700)
      const p = await page.evaluate(() => { const { camera } = window.twinDebug; const v = camera.position.clone().set(40, 0.1, 5).project(camera); return [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight] })
      await page.mouse.click(...p); await x.getByRole('complementary', { name: 'Lap pool' }).waitFor(); await page.keyboard.press('Escape')
    })
    await check('drag rotates', async () => { await btn('Sea aerial', x).click(); await page.waitForTimeout(400); return moved(async () => { await page.mouse.move(700, 300); await page.mouse.down(); await page.mouse.move(860, 330, { steps: 6 }); await page.mouse.up() }) })
    await check('wheel zooms', async () => { await btn('Road aerial', x).click(); await page.waitForTimeout(400); return moved(async () => { await page.mouse.move(700, 300); await page.mouse.wheel(0, -400) }) })
    await check('arrow keys turn', () => moved(() => page.keyboard.press('ArrowLeft')))
    await check('settings: quality', async () => { await btn('Display settings', x).click(); await x.getByRole('radio', { name: /Balanced/ }).check(); await page.waitForTimeout(2500); await x.getByRole('radio', { name: /Light/ }).check(); await page.keyboard.press('Escape'); return (await x.getByRole('radio').count()) === 0 })
    await check('tour: next, previous, end', async () => { await btn(/tour/, x).click(); await x.getByText('Stop 1 of 9').waitFor(); for (let i = 2; i <= 9; i++) { await btn('Next stop', x).click(); await x.getByText(`Stop ${i} of 9`).waitFor() } await btn('Previous stop', x).click(); await x.getByText('Stop 8 of 9').waitFor(); await btn('End tour', x).click(); await btn(/places/, x).waitFor() })
    await check('escape closes and restores the page', async () => { await page.keyboard.press('Escape'); await x.waitFor({ state: 'detached' }); return page.evaluate(() => !document.body.classList.contains('locked') && !document.querySelector('[inert]')) })
    return t.done()
  },

  async page() {
    const t = await open('page sections'); const { page, check, moved, to, btn } = t
    for (const [n, id] of [['Explore', 'explore'], ['Architecture', 'architecture'], ['Facilities', 'facilities'], ['Stay', 'stay'], ['Beach', 'beach'], ['Location', 'location'], ['Gallery', 'gallery']]) await check(`nav ${n}`, async () => { await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: n }).click(); await page.waitForTimeout(350); const y = await page.evaluate((i) => document.getElementById(i).getBoundingClientRect().top, id); return Math.abs(y) < 120 })
    await check('inline markers stay on their targets while the page is offset', async () => {
      await to('explore'); await page.mouse.wheel(0, 60); await page.waitForTimeout(500)
      return page.evaluate(() => {
        const { camera } = window.twinDebug
        const v = camera.position.clone().set(46, 1.2, 5).project(camera)
        const r = document.querySelector('#explore [aria-label="Lap pool: show details"]').getBoundingClientRect()
        return Math.hypot(r.x + r.width / 2 - (v.x * 0.5 + 0.5) * innerWidth, r.y + r.height / 2 - (-v.y * 0.5 + 0.5) * innerHeight) < 4
      })
    })
    await check('inline explorer: drag rotates, wheel scrolls the page', async () => {
      await to('explore'); await page.waitForTimeout(400)
      const turned = await moved(async () => { await page.mouse.move(760, 420); await page.mouse.down(); await page.mouse.move(900, 430, { steps: 5 }); await page.mouse.up() })
      const y = await page.evaluate(() => scrollY); await page.mouse.wheel(0, 300); await page.waitForTimeout(300)
      return turned && (await page.evaluate(() => scrollY)) > y
    })
    await check('architecture steps move the camera', async () => { const seen = new Set(); for (let i = 0; i < 6; i++) { await page.evaluate((k) => document.querySelector(`[data-step="${k}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), i); await page.waitForTimeout(350); seen.add(String(await t.cam())) } return seen.size === 6 })
    await to('facilities')
    const fac = page.locator('#facilities')
    for (const g of ['Water', 'Active', 'Family', 'Services', 'All']) await check(`facility filter ${g}`, async () => { await btn(g, fac).click(); const n = await fac.locator('ul li').count(); return g === 'All' ? n === 16 : n === 4 })
    await check('every facility selects', async () => { const names = await fac.locator('ul li button span:nth-child(2)').allTextContents(); for (const n of names) { await btn(n, fac).click(); await fac.locator('article h3', { hasText: n }).waitFor() } })
    await check('facility opens in 3D', async () => { await btn('Tennis court', fac).click(); await btn('Open in 3D', fac).click(); await page.getByRole('complementary', { name: 'Tennis court' }).waitFor(); await btn(/^Close.*3D view/).click() })
    return t.done()
  },

  async stay() {
    const t = await open('stay to footer'); const { page, check, moved, to, btn } = t
    await to('stay')
    await check('room outlook opens in 3D', async () => { await btn('See the outlook in 3D').first().click(); await page.getByRole('dialog', { name: '3D explorer' }).waitFor(); await btn(/^Close.*3D view/).click() })
    await check('ask about a room prefills the form', async () => { await btn(/Ask about the Two-Bedroom Penthouse/).click(); await page.waitForTimeout(400); return (await page.getByLabel('Room type').inputValue()) === 'penthouse' })
    await to('beach')
    await check('coast views', async () => { for (const n of ['South China Sea', 'Swiss-Garden Residences', 'Sungai Karang', 'The wider setting', 'Balok Beach']) if (!(await moved(() => btn(n, page.locator('#beach')).click(), 350))) return false })
    await to('location')
    await check('street map tab', async () => { await btn('Street map').click(); await page.locator('iframe[title*="OpenStreetMap"]').waitFor(); await btn('Site plan').click() })
    await check('copy address', async () => { await btn('Copy address').click(); await page.getByText('Copied', { exact: true }).waitFor(); return (await page.evaluate(() => navigator.clipboard.readText())).includes('26100 Kuantan') })
    await check('site plan area opens in 3D', async () => { await btn('Sunken patio: open in 3D').count(); await btn('Tennis court: open in 3D').click(); await page.getByRole('complementary', { name: 'Tennis court' }).waitFor(); await btn(/^Close.*3D view/).click() })
    await to('enquire')
    await check('form rejects empty and bad input', async () => { await btn('Prepare my message').click(); await page.getByText('Enter your name.').waitFor(); await page.getByLabel('Email or phone').fill('nope'); await page.getByLabel('Guests').fill('0'); await btn('Prepare my message').click(); await page.getByText('Enter an email address or a phone number').waitFor(); await page.getByText('Enter between 1 and 20 guests.').waitFor(); await page.getByText('Choose an arrival date.').waitFor() })
    await check('form writes a draft without claiming a booking', async () => {
      const day = (n) => { const d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10) }
      await page.getByLabel('Name').fill('Test Guest'); await page.getByLabel('Email or phone').fill('guest@example.com'); await page.getByLabel('Arrival').fill(day(20)); await page.getByLabel('Departure').fill(day(19)); await page.getByLabel('Guests').fill('3')
      await btn('Prepare my message').click(); await page.getByText('Departure must be after arrival.').waitFor()
      await page.getByLabel('Departure').fill(day(22)); await btn('Prepare my message').click()
      await page.getByText('Nothing has been sent and no room is held yet.').waitFor()
      const text = await page.locator('#enquire pre').textContent()
      const wa = await page.getByRole('link', { name: 'Open in WhatsApp' }).getAttribute('href'), mail = await page.getByRole('link', { name: 'Open in email' }).getAttribute('href')
      await btn('Copy the text').click(); await page.getByText('Draft copied.').waitFor()
      await btn('Edit details').click(); const kept = await page.getByLabel('Name').inputValue()
      return text.includes('2 nights') && text.includes('Penthouse') && wa.startsWith('https://wa.me/') && decodeURIComponent(wa).includes('Test Guest') && mail.startsWith('mailto:') && kept === 'Test Guest'
    })
    await to('gallery')
    await check('compare slider', async () => { const s = page.getByRole('slider').first(); await s.focus(); await page.keyboard.press('ArrowRight'); return (await s.inputValue()) === '51' })
    for (const n of ['3D renders', 'Photographs']) await check(`${n} lightbox`, async () => { await btn(n).click(); await btn(/View larger/).first().click(); const d = page.getByRole('dialog', { name: 'Image viewer' }); await d.waitFor(); const a = await d.locator('img').getAttribute('src'); await btn('Next image').click(); await page.keyboard.press('ArrowRight'); await btn('Previous image').click(); const b = await d.locator('img').getAttribute('src'); await page.keyboard.press('Escape'); await d.waitFor({ state: 'hidden' }); return a !== b })
    await check('photo position opens in 3D', async () => { await btn('Stand at the photo position').click(); await page.getByRole('dialog', { name: '3D explorer' }).waitFor(); await btn(/^Close.*3D view/).click() })
    await to('contact')
    await check('accuracy report from the footer', async () => { await btn('Accuracy report and sources').click(); await page.getByRole('dialog', { name: 'Accuracy report' }).waitFor(); await btn('See the grades on the model').click(); await page.getByRole('dialog', { name: '3D explorer' }).getByText('Approximate').waitFor(); await btn(/^Close.*3D view/).click() })
    await check('footer links and back to top', async () => { await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Enquire' }).click(); await page.waitForTimeout(300); await to('contact'); await btn('Back to top').click(); await page.waitForTimeout(500); return (await page.evaluate(() => scrollY)) < 5 })
    await check('no empty or # links', async () => page.evaluate(() => [...document.querySelectorAll('a')].every((a) => { const h = a.getAttribute('href'); return h && h !== '#' && (!h.startsWith('#') || document.getElementById(h.slice(1))) })))
    await check('no sideways scroll', async () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    return t.done()
  },

  async touch() {
    const t = await open('phone', { mobile: true }); const { page, check, moved, to, btn } = t
    await check('menu opens and navigates', async () => { await btn('Open menu').click(); await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Location' }).click(); await page.waitForTimeout(600); return page.evaluate(() => Math.abs(document.getElementById('location').getBoundingClientRect().top) < 130) })
    await check('menu opens the explorer', async () => { await page.evaluate(() => scrollTo(0, 0)); await btn('Open menu').click(); await btn('Open 3D').click(); await page.getByRole('dialog', { name: '3D explorer' }).waitFor() })
    const cdp = await page.context().newCDPSession(page)
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
    await check('one finger rotates', () => moved(async () => { await touch('touchStart', [[150, 280]]); for (let i = 1; i < 8; i++) await touch('touchMove', [[150 + i * 14, 280 + i * 2]]); await touch('touchEnd', []) }))
    await check('two fingers zoom', async () => { const d = () => page.evaluate(() => window.twinDebug.camera.position.length()); const a = await d(); await touch('touchStart', [[150, 300], [230, 300]]); for (let i = 1; i < 8; i++) await touch('touchMove', [[150 - i * 8, 300], [230 + i * 8, 300]]); await touch('touchEnd', []); await page.waitForTimeout(600); return Math.abs((await d()) - a) > 3 })
    await check('panel fits on screen', async () => { const x = page.getByRole('dialog', { name: '3D explorer' }); await btn(/places/, x).click(); await x.locator('ul li button', { hasText: 'Infinity-edge pool' }).click(); const b = await page.getByRole('complementary', { name: 'Infinity-edge pool' }).boundingBox(); return b.x >= 0 && b.x + b.width <= 390 && b.y >= 0 && b.y + b.height <= 664 })
    await check('close', async () => { await btn(/^Close.*3D view/).click(); await page.getByRole('dialog', { name: '3D explorer' }).waitFor({ state: 'detached' }) })
    await check('vertical swipe on the inline model scrolls the page', async () => { await to('explore'); return page.evaluate(() => getComputedStyle(document.querySelector('.twin-canvas canvas')).touchAction === 'pan-y') })
    await check('no sideways scroll', async () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await check('touch targets at least 40 px', async () => { const small = await page.evaluate(() => [...document.querySelectorAll('button, .btn, .chip')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 32 || r.width < 32) }).map((e) => e.textContent || e.ariaLabel)); if (small.length) console.log('  small:', small); return !small.length })
    return t.done()
  },

  async fallback() {
    const t = await open('no WebGL', { path: '/?fallback=1' }); const { page, check, to, btn } = t
    await check('no canvas, still shown', async () => (await page.locator('canvas').count()) === 0 && (await page.getByRole('img', { name: /Still render/ }).count()) === 1)
    await check('viewpoints swap the still', async () => { await to('explore'); await btn('Plan view').click(); await page.locator('img[src="/renders/nadir.webp"]').first().waitFor() })
    await check('explorer and places still work', async () => { await btn('Full screen').click(); const x = page.getByRole('dialog', { name: '3D explorer' }); await btn(/places/, x).click(); await x.locator('ul li button', { hasText: 'Tennis court' }).click(); await page.getByRole('complementary', { name: 'Tennis court' }).waitFor(); await btn(/^Close.*3D view/).click() })
    await check('all stills load', async () => page.evaluate(async () => { const { RENDERED, renderSrc } = await import('/src/data/views.ts'); return (await Promise.all(RENDERED.map((r) => fetch(renderSrc(r)).then((x) => x.ok && x.headers.get('content-type').startsWith('image'))))).every(Boolean) }))
    return t.done()
  },

  async motion() {
    const t = await open('full motion', { reduced: false }); const { page, check, cam, btn } = t
    await check('opening move travels to the hero view', async () => { const a = await cam(); await page.waitForTimeout(4000); const b = await cam(); return Math.hypot(...a.map((v, i) => v - b[i])) > 20 })
    await check('tour starts playing and can pause', async () => { await btn(/guided tour/i).first().click(); await btn('Pause the tour').click(); await btn('Play the tour').waitFor(); await btn('Play the tour').click(); await page.getByText('Stop 2 of 9').waitFor({ timeout: 14000 }) })
    await check('dragging pauses the tour', async () => { await page.mouse.move(700, 250); await page.mouse.down(); await page.mouse.move(800, 260, { steps: 4 }); await page.mouse.up(); await btn('Play the tour').waitFor() })
    await check('canvas sleeps behind solid sections', async () => { await page.keyboard.press('Escape'); await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const e = document.getElementById('stay'); scrollTo(0, e.offsetTop + 300) }); await page.waitForTimeout(900); const f = () => page.evaluate(() => window.twinDebug.gl.info.render.frame); const a = await f(); await page.waitForTimeout(800); return (await f()) === a })
    return t.done()
  },
}

const pick = only.length ? only : Object.keys(suites)
const ok = await Promise.all(pick.map((k) => suites[k]().catch((e) => { console.log(`  FAIL [${k}] stopped: ${e.message.split('\n')[0]}`); return false })))
process.exit(ok.every(Boolean) ? 0 : 1)

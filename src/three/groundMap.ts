import type { CanvasTexture } from 'three'
import { coastE, geo } from '../data/geo'
import { distToPath, inPoly, type EN } from '../lib/frame'
import { paint } from './textures'

/** The painted map covers this window (metres, east/north). */
export const MAP = { e0: -640, e1: 440, n0: -540, n1: 540 }

const FOREST: EN[][] = [
  [[-330, 170], [-190, 150], [-165, 96], [-162, 20], [-150, -30], [-160, -70], [-150, -120], [-200, -140], [-420, -150], [-470, 40]],
  [[-105, -200], [-140, -260], [-330, -235], [-420, -330], [-330, -500], [-110, -480], [-100, -300]],
  [[-60, 420], [-40, 300], [10, 292], [84, 292], [104, 240], [120, 330], [140, 420], [150, 540], [-60, 540]],
  [[-60, -215], [0, -240], [30, -262], [20, -300], [-50, -262], [-95, -215]],
]

/** 0..1 tree density used both for the painted map and for scattering instances. */
export function forestAt(e: number, n: number) {
  return FOREST.some((p) => inPoly(e, n, p)) ? 1 : 0
}

export function blocked(e: number, n: number, margin = 5) {
  if (e > coastE(n) - 78) return true
  if (e > -98 && e < 110 && n > -262 && n < 292 && !FOREST.slice(2).some((p) => inPoly(e, n, p))) return true
  if (geo.roads.some((r) => distToPath(e, n, r.pts) < r.w / 2 + margin)) return true
  if (geo.water.some((w) => (w.area ? inPoly(e, n, w.pts) : distToPath(e, n, w.pts) < (w.kind === 'river' ? 22 : 5)))) return true
  return geo.buildings.some((b) => distToPath(e, n, [...b.pts, b.pts[0]]) < margin + 1 || inPoly(e, n, b.pts))
}

/** Draws the context ground (roads, sand, forest floor, river) from map data into one texture. */
export function groundMap(size: number): CanvasTexture {
  return paint(size, size, (c, w, h, r) => {
    const sx = w / (MAP.e1 - MAP.e0)
    const X = (e: number) => (e - MAP.e0) * sx
    const Y = (n: number) => (MAP.n1 - n) * sx
    const path = (pts: readonly EN[], close = true) => {
      c.beginPath()
      pts.forEach(([e, n], i) => (i ? c.lineTo(X(e), Y(n)) : c.moveTo(X(e), Y(n))))
      if (close) c.closePath()
    }
    const blotch = (count: number, colors: string[], min: number, max: number, test?: (e: number, n: number) => boolean) => {
      for (let i = 0; i < count; i++) {
        const e = MAP.e0 + r() * (MAP.e1 - MAP.e0)
        const n = MAP.n0 + r() * (MAP.n1 - MAP.n0)
        const rad = min + r() * (max - min)
        const pick = colors[Math.floor(r() * colors.length)]
        if (test && !test(e, n)) continue
        c.fillStyle = pick
        c.beginPath(); c.ellipse(X(e), Y(n), rad * sx, rad * sx * (0.5 + r() * 0.5), r() * 3, 0, 7); c.fill()
      }
    }
    c.fillStyle = '#56713a'
    c.fillRect(0, 0, w, h)
    blotch(2600, ['rgba(70,100,40,.25)', 'rgba(125,130,70,.18)', 'rgba(50,82,34,.25)', 'rgba(150,135,90,.12)'], 3, 22)
    for (const p of FOREST) { path(p); c.fillStyle = '#2f4a22'; c.fill() }

    for (const a of geo.areas) {
      const fill = { construction: '#b59a72', cemetery: '#7f8d55', parking: '#5b5e60', marketplace: '#66686a', retail: '#6d6e6b', commercial: '#6d8246' }[a.kind]
      if (!fill) continue
      path(a.pts); c.fillStyle = fill; c.fill()
    }
    // OSK Ombak parcel: bare graded sand in the aerial imagery
    const ombak = geo.areas.find((a) => a.kind === 'construction')
    if (ombak) {
      c.save(); path(ombak.pts); c.clip()
      blotch(900, ['rgba(205,175,130,.35)', 'rgba(150,125,90,.25)', 'rgba(120,130,80,.18)'], 2, 9, (e, n) => e > -90 && e < 100 && n < -88 && n > -270)
      // coconut plantation and scrub still standing in the 2022 drone photograph
      blotch(5200, ['rgba(92,120,48,.42)', 'rgba(126,146,66,.36)', 'rgba(70,98,40,.34)'], 1.2, 5, (e, n) => e > -34 && e < 104 && n < -100 && n > -270)
      c.restore()
    }

    // sand: dry berm, damp band, wet foreshore
    const band = (from: number, to: number, fill: string) => {
      c.beginPath()
      for (let n = MAP.n0 - 10; n <= MAP.n1 + 10; n += 6) {
        const wob = Math.sin(n * 0.045) * 2.500 + Math.sin(n * 0.13) * 1.300
        const x = X(coastE(n) + from + wob)
        if (n === MAP.n0 - 10) c.moveTo(x, Y(n)); else c.lineTo(x, Y(n))
      }
      for (let n = MAP.n1 + 10; n >= MAP.n0 - 10; n -= 6) c.lineTo(X(coastE(n) + to), Y(n))
      c.closePath(); c.fillStyle = fill; c.fill()
    }
    band(-79, 600, '#d6c298')
    blotch(7000, ['rgba(255,244,215,.22)', 'rgba(190,165,120,.14)'], 0.6, 3.500, (e, n) => e > coastE(n) - 76)
    band(-34, 600, 'rgba(190,164,122,.55)')
    band(-20, 600, 'rgba(150,124,88,.55)')
    band(-7, 600, 'rgba(118,98,72,.6)')
    for (let i = 0; i < 900; i++) {
      const n = MAP.n0 + r() * (MAP.n1 - MAP.n0)
      const e = coastE(n) - 30 + r() * 36
      c.strokeStyle = r() > 0.5 ? 'rgba(235,220,190,.2)' : 'rgba(90,75,55,.16)'
      c.lineWidth = 0.5 * sx
      c.beginPath(); c.moveTo(X(e), Y(n)); c.lineTo(X(coastE(n + 14) + (e - coastE(n)) + r() * 2), Y(n + 14)); c.stroke()
    }
    // beach scrub in front of the coconut line, open at the courtyard axis
    blotch(1500, ['rgba(96,122,54,.5)', 'rgba(120,138,70,.4)'], 0.8, 3, (e, n) => e > 84 && e < 108 && (n > 38 || n < -9) && n < 260 && n > -100)

    // river to the south
    for (const wtr of geo.water) {
      if (wtr.area) { path(wtr.pts); c.fillStyle = '#3f5637'; c.fill(); continue }
      path(wtr.pts, false)
      c.strokeStyle = wtr.kind === 'river' ? '#5e6d54' : '#54664b'
      c.lineWidth = (wtr.kind === 'river' ? 30 : 5) * sx
      c.lineCap = c.lineJoin = 'round'
      c.stroke()
    }

    // roads
    c.lineCap = c.lineJoin = 'round'
    const order = ['track', 'service', 'residential', 'unclassified', 'tertiary', 'trunk_link', 'trunk']
    const roads = [...geo.roads].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
    for (const rd of roads) {
      path(rd.pts, false)
      c.strokeStyle = rd.kind === 'track' ? '#c4a878' : 'rgba(150,150,130,.8)'
      c.lineWidth = (rd.w + 1.6) * sx
      c.stroke()
    }
    for (const rd of roads) {
      if (rd.kind === 'track') continue
      path(rd.pts, false)
      c.strokeStyle = rd.kind.startsWith('trunk') ? '#4b4e51' : '#5a5d5f'
      c.lineWidth = rd.w * sx
      c.stroke()
    }
    for (const rd of roads) {
      if (rd.kind !== 'trunk' && rd.kind !== 'tertiary') continue
      path(rd.pts, false)
      c.setLineDash([4 * sx, 6 * sx])
      c.strokeStyle = 'rgba(245,245,240,.9)'
      c.lineWidth = 0.32 * sx
      c.stroke()
      c.setLineDash([])
    }
  }, { seed: 42 })
}

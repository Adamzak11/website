import { useMemo } from 'react'
import { geo, groundY } from '../data/geo'
import * as site from '../data/site'
import { rng, type EN } from '../lib/frame'
import { Batches } from './Batches'
import { GeoBuilder, type Frame } from './builder'
import { SimplePool } from './Water'

/** Neighbouring buildings from OpenStreetMap footprints. Heights are only known where the map or photographs give storeys. */
function buildContext() {
  const b = new GeoBuilder()
  const r = rng(99)
  const HOTEL = new Set(['1585374176', '1585374177', '1585374178'])
  for (const h of geo.buildings) {
    const cx = h.pts.reduce((s, p) => s + p[0], 0) / h.pts.length
    if (cx > 200) continue
    const swiss = h.id === '1585374172' || h.id === '1585374173'
    if (swiss || HOTEL.has(h.id) || h.id === '1585374179') {
      // Swiss-Garden Residences: storeys read from the west drone photograph
      const floors = swiss ? 8 : 4
      const top = floors * 3.2
      b.evi = 1
      b.prism('ctx', h.pts, 0, top, '#eceded', 'ot')
      b.prism('paint', h.pts, top, top + 1.1, '#f3f3f0', 'o', '#9da2a4', 'paint')
      if (swiss) {
        b.prism('paint', shrink(h.pts, 0.55), top + 1.1, top + 3.6, '#7e858b', 'o')
      }
      continue
    }
    b.evi = 2
    const height = h.kind === 'house' ? 3.6 : h.kind === 'retail' ? 4.6 : h.kind === 'service' ? 3.4 : 4.4
    const roofs = h.kind === 'house' ? ['#a4523c', '#8f4a3b', '#6b7f92', '#9a6a4c'] : ['#5f8fb3', '#7a868d', '#a95d46', '#8c9499', '#4f7fa8']
    const roof = roofs[Math.floor(r() * roofs.length)]
    b.prism('paint', h.pts, -0.2, height, ['#e6dfd2', '#dcd6cc', '#e9e6df', '#d5cfc2'][Math.floor(r() * 4)], 'ot')
    gabled(b, h.pts, height, roof)
  }
  // low headland on the northern horizon, visible in the operator's photographs
  b.evi = 2
  for (const [e, n, rad, hgt] of [[1900, 6100, 760, 118], [2700, 6500, 900, 92], [1100, 5900, 700, 84], [3500, 6700, 560, 58]]) {
    const seg = 26
    for (let k = 0; k < 4; k++) for (let i = 0; i < seg; i++) {
      const P = (kk: number, ii: number): [number, number, number] => {
        const t = kk / 4, a = (ii / seg) * Math.PI * 2
        return [e + Math.cos(a) * rad * t, -8 + hgt * Math.cos((t * Math.PI) / 2) * (0.86 + 0.14 * Math.sin(ii * 2.3 + n)), -(n + Math.sin(a) * rad * 0.45 * t)]
      }
      b.quad('paint', P(k, i), P(k, i + 1), P(k + 1, i + 1), P(k + 1, i), [0, 1, 0.3], '#4d6a58')
    }
  }
  return b.build()
}

function shrink(pts: EN[], k: number): EN[] {
  const c: EN = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]
  return pts.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k])
}

/** Simple pitched roof over the oriented bounding box of a footprint. */
function gabled(b: GeoBuilder, pts: EN[], y: number, hex: string) {
  let best = 0, ang = 0
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]
    const l = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (l > best) { best = l; ang = Math.atan2(q[1] - p[1], q[0] - p[0]) }
  })
  const [c, s] = [Math.cos(ang), Math.sin(ang)]
  const uv = pts.map((p) => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c])
  const u0 = Math.min(...uv.map((q) => q[0])) - 0.5, u1 = Math.max(...uv.map((q) => q[0])) + 0.5
  const v0 = Math.min(...uv.map((q) => q[1])) - 0.5, v1 = Math.max(...uv.map((q) => q[1])) + 0.5
  const f: Frame = { o: [0, 0], u: [c, s], d: [-s, c] }
  const at = (u: number, yy: number, v: number): [number, number, number] => [f.u[0] * u + f.d[0] * v, yy, -(f.u[1] * u + f.d[1] * v)]
  const vm = (v0 + v1) / 2, rise = Math.min(2.4, (v1 - v0) * 0.16)
  b.quad('roof', at(u0, y - 0.05, v0), at(u1, y - 0.05, v0), at(u1, y + rise, vm), at(u0, y + rise, vm), [0, 1, 0], hex, [0, 0, u1 - u0, 0, u1 - u0, 5, 0, 5])
  b.quad('roof', at(u0, y - 0.05, v1), at(u1, y - 0.05, v1), at(u1, y + rise, vm), at(u0, y + rise, vm), [0, 1, 0], hex, [0, 0, u1 - u0, 0, u1 - u0, 5, 0, 5])
  for (const u of [u0 + 0.5, u1 - 0.5]) b.quad('paint', at(u, y - 0.05, v0), at(u, y - 0.05, v1), at(u, y + rise, vm), at(u, y + rise, vm), [u < u0 + 1 ? -c : c, 0, u < u0 + 1 ? s : -s], '#d9d3c7')
}

/** Everything people touch: umbrellas, loungers, lamps, play equipment, cars. */
function buildFurniture() {
  const b = new GeoBuilder()
  const r = rng(314)
  b.evi = 1
  for (const u of site.UMBRELLAS) {
    b.cylinder('dark', u.e, u.n, 0.045, u.y, u.y + 2.55, '#3a2f28', 6, 'ot')
    const seg = 8, R = 1.5
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2
      const top: [number, number, number] = [u.e, u.y + 2.75, -u.n]
      const p0: [number, number, number] = [u.e + Math.cos(a0) * R, u.y + 2.2, -(u.n + Math.sin(a0) * R)]
      const p1: [number, number, number] = [u.e + Math.cos(a1) * R, u.y + 2.2, -(u.n + Math.sin(a1) * R)]
      b.quad('paint', p0, p1, top, top, [0, 1, 0], '#f2e8d2')
      b.quad('paint', p0, p1, top, top, [0, -1, 0], '#d9ccb2')
      const q0: [number, number, number] = [p0[0], p0[1] - 0.16, p0[2]], q1: [number, number, number] = [p1[0], p1[1] - 0.16, p1[2]]
      b.quad('paint', q0, q1, p1, p0, [Math.cos(a0), 0, -Math.sin(a0)], '#f2e8d2')
    }
  }
  const lounger = (e: number, n: number, y: number, yaw: number, hex: string) => {
    const f: Frame = { o: [e, n], u: [Math.cos(yaw), Math.sin(yaw)], d: [-Math.sin(yaw), Math.cos(yaw)] }
    const prof: [number, number][] = [[-0.95, 0.16], [-0.6, 0.2], [-0.25, 0.42], [0.1, 0.2], [0.45, 0.26], [0.95, 0.84]]
    for (let i = 1; i < prof.length; i++) {
      const [d0, y0] = prof[i - 1], [d1, y1] = prof[i]
      const A = (u: number, d: number, yy: number): [number, number, number] => [f.o[0] + f.u[0] * u + f.d[0] * d, y + yy, -(f.o[1] + f.u[1] * u + f.d[1] * d)]
      b.quad('paint', A(-0.33, d0, y0), A(0.33, d0, y0), A(0.33, d1, y1), A(-0.33, d1, y1), [0, 1, 0], hex)
      b.quad('paint', A(-0.33, d0, y0 - 0.09), A(0.33, d0, y0 - 0.09), A(0.33, d1, y1 - 0.09), A(-0.33, d1, y1 - 0.09), [0, -1, 0], '#c9c5bb')
      for (const s of [-0.33, 0.33]) b.quad('paint', A(s, d0, y0 - 0.09), A(s, d1, y1 - 0.09), A(s, d1, y1), A(s, d0, y0), [f.u[0] * Math.sign(s), 0, -f.u[1] * Math.sign(s)], '#dedad0')
    }
  }
  for (const [e, n, y] of site.LOUNGERS) { lounger(e, n, y, 0, '#fbfaf6'); lounger(e + 0.95, n, y, 0, '#fbfaf6') }
  for (const [e, n, yaw] of [[33.5, 5.400, 1.57], [43, 5.400, 1.57], [52, 5.400, 1.57], [61.8, 5.4, 1.57], [38.500, 33, 0.6], [39.600, 32.300, 0.6], [66.300, -16.500, 1.57], [66.300, -19, 1.57]]) lounger(e, n, e > 66 ? 0.4 : 0.1, yaw, '#e9e5da')
  for (const e of site.AQUA_SEATS) lounger(e, 12.3, -0.12, 0.35, '#f4f6f3')

  for (const [e, n] of site.LAMPS) {
    const y = e > 80 ? -1.4 : 0
    b.cylinder('dark', e, n, 0.07, y, y + 4.6, '#23292f', 8, 'ot')
    b.cube('dark', e - 0.7, e + 0.1, n - 0.16, n + 0.16, y + 4.55, y + 4.7, '#23292f', '')
    b.cube('glow', e - 0.66, e - 0.1, n - 0.13, n + 0.13, y + 4.5, y + 4.54, '#ffe0a6', '')
  }
  // night-time pools of light under the lamps
  for (const [e, n] of site.LAMPS) if (e > 0 && e < 80) {
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2, a1 = ((k + 1) / 14) * Math.PI * 2, R = 3.2
      b.quad('halo', [e, 0.16, -n], [e, 0.16, -n], [e + Math.cos(a1) * R, 0.16, -(n + Math.sin(a1) * R)], [e + Math.cos(a) * R, 0.16, -(n + Math.sin(a) * R)], [0, 1, 0], '#ffc677', [0, 0, 0, 0, 1, 0, 1, 0])
    }
  }

  // garden pavilion
  const P = site.PAVILION
  b.cube('paint', P.e - P.w / 2, P.e + P.w / 2, P.n - P.d / 2, P.n + P.d / 2, 2.85, 3.05, '#e9d3a2', '')
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.cylinder('dark', P.e + (sx * (P.w - 0.6)) / 2, P.n + (sy * (P.d - 0.6)) / 2, 0.09, 0, 2.85, '#4a4038', 8, 'ot')
  b.cube('timber', P.e - 1.4, P.e + 1.4, P.n - 0.35, P.n + 0.35, 0.05, 0.78, '#ffe0d0')
  // slatted pergola beside the lounge pool
  for (let i = 0; i < 9; i++) b.cube('dark', 33.500 + i * 0.5, 33.62 + i * 0.5, 15.300, 18.6, 2.5, 2.62, '#2a2522', '')
  for (const [e, n] of [[33.500, 15.4], [37.6, 15.4], [33.500, 18.5], [37.6, 18.5]]) b.cylinder('dark', e, n, 0.07, 0, 2.5, '#2a2522', 6, 'ot')

  // net pyramid
  const { e: pe, n: pn } = site.PLAY_NET
  b.cylinder('dark', pe, pn, 0.1, 0.1, 5.6, '#5a6066', 10, 'o')
  const rod = (a: [number, number, number], c: [number, number, number], w: number, hex: string) => {
    const dx = c[0] - a[0], dz = c[2] - a[2], l = Math.hypot(dx, dz) || 1
    const sx = (-dz / l) * w, sz = (dx / l) * w
    b.quad('dark', [a[0] - sx, a[1], a[2] - sz], [a[0] + sx, a[1], a[2] + sz], [c[0] + sx, c[1], c[2] + sz], [c[0] - sx, c[1], c[2] - sz], [0, 1, 0], hex)
    b.quad('dark', [a[0], a[1] - w, a[2]], [a[0], a[1] + w, a[2]], [c[0], c[1] + w, c[2]], [c[0], c[1] - w, c[2]], [sx, 0, sz], hex)
    b.quad('dark', [a[0], a[1] - w, a[2]], [a[0], a[1] + w, a[2]], [c[0], c[1] + w, c[2]], [c[0], c[1] - w, c[2]], [-sx, 0, -sz], hex)
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2
    const at = (ang: number, t: number): [number, number, number] => [pe + Math.cos(ang) * 4.2 * t, 5.5 - 5.3 * t, -(pn + Math.sin(ang) * 4.2 * t)]
    rod(at(a, 0.03), at(a, 1), 0.025, '#b4502f')
    for (const t of [0.25, 0.42, 0.6, 0.78]) rod(at(a, t), at(a1, t), 0.02, '#c9582f')
  }
  // slide on the tallest mound, seesaw, climbing cube
  for (let i = 0; i < 6; i++) b.cube('paint', 72.6 + i * 0.32, 72.94 + i * 0.32, 68.300, 69.2, 1.300 - i * 0.22, 1.36 - i * 0.22, '#2b57b8', '')
  b.cube('paint', 70, 72.400, 79, 79.350, 0.55, 0.65, '#d8d8d4', '')
  b.cylinder('paint', 71.2, 79.170, 0.14, 0, 0.55, '#2b57b8', 10, 'o')
  b.cube('paint', 69.500, 71, 84.5, 86, 0.1, 1.500, '#2f6fd0')
  b.cube('paint', 69.700, 70.8, 84.700, 85.8, 1.5, 2.500, '#e8dcae')

  // beach volleyball posts seen in several photographs
  b.evi = 2
  for (const n of [14, 22]) b.cylinder('paint', 118, n, 0.05, groundY(118, n) - 0.2, groundY(118, n) + 2.4, '#d5d5d0', 6, 'o')
  b.panel('mesh', { o: [118, 14], u: [0, 1], d: [1, 0] }, 0, 8, groundY(118, 18) + 1.450, groundY(118, 18) + 2.35, 0, '#e8e8e4')
  // beach hut by the northern access track (OSM building way 1585374200 handled as context)

  // parked cars along the frontage and northern drive
  const PAINT = ['#f4f4f4', '#d9dcde', '#1f2326', '#8d9297', '#9c1f25', '#274a78', '#f4f4f4', '#b9bdc0']
  const car = (e: number, n: number, yaw: number) => {
    const f: Frame = { o: [e, n], u: [Math.cos(yaw), Math.sin(yaw)], d: [-Math.sin(yaw), Math.cos(yaw)] }
    const hex = PAINT[Math.floor(r() * PAINT.length)]
    b.box('glass', f, -2.1, 2.1, 0.32, 0.86, -0.86, 0.86, '#444a50', 'fblrto')
    b.box('car', f, -2.1, 2.1, 0.34, 0.86, -0.86, 0.86, hex, '')
    b.box('glass', f, -1.350, 1.05, 0.86, 1.36, -0.76, 0.76, '#1c242a', 'o')
    b.box('car', f, -1.1, 0.7, 1.36, 1.42, -0.7, 0.7, hex, 'o')
    for (const u of [-1.3, 1.3]) for (const d of [-0.87, 0.75]) b.box('dark', f, u - 0.32, u + 0.32, 0.02, 0.62, d, d + 0.12, '#15181a', 'o')
  }
  b.evi = 2
  for (let n = 59.700; n > -76; n -= 2.6) {
    if (r() < 0.55) car(-65.500, n, 0)
    if (r() < 0.45) car(-75.700, n, Math.PI)
  }
  for (let x = -42.700; x < 57; x += 2.6) if (r() < 0.5) car(x, 100.100, Math.PI / 2)
  for (const [e, n, y] of [[-107.4, -60, 1.6], [-106.9, 40, 1.57], [-103.600, 84, -1.57], [-104.400, -4, -1.57], [-107.700, 150, 1.55], [-108.400, -140, 1.62], [-104.200, 200, -1.57]]) car(e, n, y)
  return b.build()
}

export function Surroundings() {
  const ctx = useMemo(buildContext, [])
  const fur = useMemo(buildFurniture, [])
  return (
    <group>
      <Batches parts={ctx} />
      <Batches parts={fur} reflect />
      {geo.pools.map((p, i) => <SimplePool key={i} poly={p} />)}
    </group>
  )
}

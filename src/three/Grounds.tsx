import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, MeshStandardMaterial, SRGBColorSpace } from 'three'
import * as site from '../data/site'
import { groundY } from '../data/geo'
import { rng, type EN } from '../lib/frame'
import { GeoBuilder, circle } from './builder'
import { groundMap, MAP } from './groundMap'
import { withEvidence } from './materials'
import { Batches } from './Batches'

function coping(b: GeoBuilder, poly: EN[], w: number, h: number, hex: string, open = false) {
  const area = poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)
  const pts = area < 0 ? [...poly].reverse() : poly
  pts.forEach((p, i) => {
    // an open run has no closing segment; reversal moves the gap to the same pair of points
    if (open && i === pts.length - 1) return
    const q = pts[(i + 1) % pts.length]
    const l = Math.hypot(q[0] - p[0], q[1] - p[1])
    const u: EN = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
    b.box('concrete', { o: p, u, d: [u[1], -u[0]] }, -w * 0.4, l + w * 0.4, 0, h, 0, w, hex, 'o')
  })
}

function buildCourtyard() {
  const b = new GeoBuilder()
  const r = rng(5)
  b.evi = 0
  const G = '#ffffff'
  b.cap('paving', site.PAVING, 0.02, 1, G)
  site.PATHS.forEach((p, i) => b.cap('concrete', p, i === 3 ? -1.28 : 0.035, 1, '#d7d0c4'))
  site.TURF.forEach((p) => b.cap('turf', p, 0.05, 1, G))
  b.cap('lawn', site.LAWN, 0.05, 1, G)
  b.cap('timber', site.POOL_DECK, 0.09, 1, G)
  b.cap('timber', site.RED_DECK, 0.07, 1, '#ffd9cf')
  b.cap('timber', site.SEAT_DECK, 0.07, 1, '#ffd9cf')
  b.prism('timber', site.CATCH_DECK, -1.6, -1.28, '#ffd9cf', 'o')
  b.cap('concrete', site.SAND_STRIP, -1.27, 1, '#e9cfa4')
  b.prism('turf', site.TURF_STAGE, 0, 0.42, G, 'o')

  // infinity-edge retaining wall and white weir
  const edge: EN[] = [[74.2, 35], [73.7, 30], [73.2, 25], [72.9, 19], [72.8, 13], [73, 7], [73.6, 1], [74.4, -3.5], [75.4, -7.2]]
  for (let i = 1; i < edge.length; i++) {
    const p = edge[i], q = edge[i - 1]
    const l = Math.hypot(q[0] - p[0], q[1] - p[1])
    const u: EN = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
    b.box('paint', { o: p, u, d: [u[1], -u[0]] }, -0.05, l + 0.05, -1.7, 0.1, 0, 0.55, '#f0efea', 'bo')
  }
  // pool copings
  coping(b, site.LAP_POOL, 0.4, 0.13, '#e9e4db')
  coping(b, site.AQUA_POOL, 0.3, 0.13, '#cfc6bb')
  coping(b, site.LEISURE_POOL.slice(0, 11).concat([[74.2, 34.8]]), 0.3, 0.12, '#bdb2a6', true)
  coping(b, [...site.LEISURE_POOL.slice(18), [44.2, 33.6]], 0.3, 0.12, '#bdb2a6', true)
  // lap lanes
  for (const n of [-1.300, -3.900, -6.500]) {
    b.cube('paint', 28.600, 63.200, n - 0.12, n + 0.12, 0.066, 0.068, '#0d4f73', 'os')
    for (const e of [28.6, 63.2]) b.cube('paint', e - 0.12, e + 0.12, n - 0.55, n + 0.55, 0.066, 0.068, '#0d4f73', 'os')
  }
  // sunken patio with bridge
  const { e, n, r: R } = site.PATIO
  const ring = (ri: number, ro: number, y0: number, y1: number, hex: string) => {
    const o = circle(e, n, ro, 40), i = circle(e, n, ri, 40)
    for (let k = 0; k < 40; k++) {
      const a = k, c = (k + 1) % 40
      const ang = ((k + 0.5) / 40) * Math.PI * 2
      if (ang > 4.45 && ang < 4.98) continue
      const out: [number, number, number] = [Math.cos(ang), 0, -Math.sin(ang)]
      b.quad('concrete', [o[a][0], y0, -o[a][1]], [o[c][0], y0, -o[c][1]], [o[c][0], y1, -o[c][1]], [o[a][0], y1, -o[a][1]], out, hex, [0, 0, 1, 0, 1, 1, 0, 1])
      b.quad('concrete', [i[a][0], y0, -i[a][1]], [i[c][0], y0, -i[c][1]], [i[c][0], y1, -i[c][1]], [i[a][0], y1, -i[a][1]], [-out[0], 0, -out[2]], hex, [0, 0, 1, 0, 1, 1, 0, 1])
      b.quad('concrete', [i[a][0], y1, -i[a][1]], [i[c][0], y1, -i[c][1]], [o[c][0], y1, -o[c][1]], [o[a][0], y1, -o[a][1]], [0, 1, 0], hex, [0, 0, 1, 0, 1, 1, 0, 1])
    }
  }
  ring(R - 0.5, R, -0.2, 0.62, '#b9ad97')
  ring(R - 1.05, R - 0.5, -0.2, 0.3, '#c8b99f')
  b.cylinder('concrete', e, n, R - 0.4, 0, 0.075, '#d9c7a4', 40, 'os')
  b.cube('timber', e - 0.95, e + 0.95, n - 5.500, n - R + 0.700, 0.02, 0.2, '#ffd9cf')

  // raised beds and hedge planters
  for (const bed of site.BEDS) b.prism('concrete', bed.poly, 0, bed.h, '#8a8780', 'o', '#4a3a26', 'concrete')
  for (const p of site.PLANTERS) {
    b.cube('concrete', p.e - p.s / 2, p.e + p.s / 2, p.n - p.s / 2, p.n + p.s / 2, 0, 0.62, '#918c84', 'o', 'concrete', '#4a3a26')
  }
  for (const h of site.HEDGES) b.cube('concrete', h.e0, h.e1, h.n0, h.n1, 0, h.h, '#918c84', 'o', 'concrete', '#4a3a26')

  // rubber play areas
  site.RUBBER.forEach(([hex, poly], i) => b.cap('rubber', poly, 0.03 + i * 0.012, 1, hex))
  b.cap('rubber', circle(site.PLAY_NET.e, site.PLAY_NET.n, site.PLAY_NET.r, 8), 0.14, 1, '#2c8fcb')
  b.evi = 1
  for (const m of site.MOUNDS) {
    const seg = 20
    for (let k = 0; k < 5; k++) for (let s = 0; s < seg; s++) {
      const P = (ki: number, si: number): [number, number, number] => {
        const t = ki / 5, a = (si / seg) * Math.PI * 2
        return [m.e + Math.cos(a) * m.r * t, 0.06 + m.h * Math.cos((t * Math.PI) / 2) ** 0.8, -(m.n + Math.sin(a) * m.r * t)]
      }
      b.quad('turf', P(k, s), P(k, s + 1), P(k + 1, s + 1), P(k + 1, s), [0, 1, 0], '#d9ffc4')
    }
  }

  // tennis court
  b.evi = 0
  b.cap('rubber', site.TENNIS, 0.03, 1, '#8e3f33')
  b.cube('rubber', 62, 73, -85, -61.300, 0, 0.045, '#2f6b4b', 'os')
  const line = (e0: number, e1: number, n0: number, n1: number) => b.cube('paint', e0, e1, n0, n1, 0.05, 0.055, '#f7f7f2', 'os')
  for (const x of [62, 63.37, 71.57, 72.94]) line(x, x + 0.06, -85, -61.3)
  for (const y of [-85, -61.36, -66.700, -79.600]) line(y < -70 && y > -80 ? 63.37 : 62, 73, y, y + 0.06)
  line(67.45, 67.51, -79.6, -66.7)
  b.panel('mesh', { o: [61.500, -73.15], u: [1, 0], d: [0, 1] }, 0, 12, 0.05, 1.05, 0, '#1d2a24')

  // vehicle areas
  site.ASPHALT.forEach((p, i) => b.cap('asphalt', p, 0.012 + i * 0.004, 1, G))
  b.cap('paving', site.ARRIVAL_PAVING, 0.045, 1, '#ffe2d8')
  for (let n = 61; n > -78; n -= 2.6) b.cube('paint', -67.8, -63.100, n, n + 0.1, 0.05, 0.055, '#eeeeea', 'os')
  for (let q = 60; q > -78; q -= 2.6) b.cube('paint', -78, -73.400, q, q + 0.1, 0.05, 0.055, '#eeeeea', 'os')
  for (let x = -44; x < 58; x += 2.6) b.cube('paint', x, x + 0.1, 97.800, 102.4, 0.05, 0.055, '#eeeeea', 'os')
  // perimeter fences
  b.evi = 1
  const fence = (pts: EN[], y: number, h: number, mat: string, hex: string) => {
    for (let i = 1; i < pts.length; i++) {
      const [p, q] = [pts[i - 1], pts[i]]
      const l = Math.hypot(q[0] - p[0], q[1] - p[1])
      const u: EN = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
      b.panel(mat, { o: p, u, d: [u[1], -u[0]] }, 0, l, y, y + h, 0, hex)
    }
  }
  fence([[81, 101], [83.6, 40], [84, 20], [83.800, -10], [81.6, -89]], -1.42, 1.500, 'fence', '#59636a')
  fence([[58.8, -57.4], [76.3, -57.5], [76.1, -89], [58.5, -88.8], [58.8, -57.4]], 0, 3.4, 'mesh', '#2f7a50')
  fence([[-60, 104], [76, 104]], 0, 1.8, 'fence', '#59636a')
  fence([[-60, -90.4], [79, -91.2]], 0, 2, 'fence', '#8b9196')
  void r
  return b.build()
}

function buildTerrain() {
  const es: number[] = []
  for (let e = -640; e < 60; e += 24) es.push(e)
  for (let e = 60; e < 200; e += 2.500) es.push(e)
  for (let e = 200; e < 440; e += 12) es.push(e)
  es.push(440)
  const ns: number[] = []
  for (let n = -540; n < 540; n += 8) ns.push(n)
  ns.push(540)
  const p: number[] = [], t: number[] = [], idx: number[] = []
  for (const n of ns) for (const e of es) {
    p.push(e, groundY(e, n), -n)
    t.push((e - MAP.e0) / (MAP.e1 - MAP.e0), (n - MAP.n0) / (MAP.n1 - MAP.n0))
  }
  const W = es.length
  for (let j = 0; j < ns.length - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = j * W + i
    idx.push(a, a + 1, a + W + 1, a, a + W + 1, a + W)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(t), 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export function Grounds({ mapSize }: { mapSize: number }) {
  const parts = useMemo(buildCourtyard, [])
  const terrain = useMemo(buildTerrain, [])
  const mat = useMemo(() => {
    const map = groundMap(mapSize)
    map.colorSpace = SRGBColorSpace
    const m = new MeshStandardMaterial({ map, roughness: 0.97 })
    // Fine world-space grain so the painted map holds up at eye level.
    return withEvidence(m, 2, (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGW;').replace('#include <project_vertex>', '#include <project_vertex>\nvGW = (modelMatrix * vec4(transformed,1.)).xyz;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vGW;
        float gh(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1))) * 43758.5453); }
        float gn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x), mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x), f.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        { float d = length(cameraPosition - vGW);
          float k = 1. - smoothstep(60., 420., d);
          float g = gn(vGW.xz*2.7)*.5 + gn(vGW.xz*9.)*.3 + gn(vGW.xz*.6)*.4;
          diffuseColor.rgb *= mix(1., .72 + g*.46, k); }`)
    }, 'ground')
  }, [mapSize])
  return (
    <group>
      <mesh geometry={terrain} material={mat} receiveShadow raycast={() => null} />
      <Batches parts={parts} castShadow={false} />
    </group>
  )
}

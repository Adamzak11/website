import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2 } from 'three'
import type { EN } from '../lib/frame'

/** Evidence grade carried by every piece of geometry. */
export type Evidence = 0 | 1 | 2 // 0 verified, 1 derived, 2 approximate

type V = [number, number, number]
interface Buf { p: number[]; n: number[]; t: number[]; c: number[]; i: number[] }

/** Oriented facade frame: origin + along-direction u + outward direction d, all in east/north metres. */
export interface Frame { o: EN; u: EN; d: EN }

const colorCache = new Map<string, V>()
function rgb(hex: string): V {
  let c = colorCache.get(hex)
  if (!c) {
    const k = new Color(hex)
    c = [k.r, k.g, k.b]
    colorCache.set(hex, c)
  }
  return c
}

const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/**
 * Accumulates procedural geometry into one merged buffer per material + evidence grade,
 * so an entire tower renders in a handful of draw calls.
 */
export class GeoBuilder {
  private bufs = new Map<string, Buf>()
  evi: Evidence = 0

  private buf(mat: string) {
    const key = `${mat}|${this.evi}`
    let b = this.bufs.get(key)
    if (!b) {
      b = { p: [], n: [], t: [], c: [], i: [] }
      this.bufs.set(key, b)
    }
    return b
  }

  /** Quad a-b-c-d (perimeter order), re-wound if needed so it faces `out`. */
  quad(mat: string, a: V, b: V, c: V, d: V, out: V, hex = '#ffffff', uv: [number, number, number, number, number, number, number, number] = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const g = this.buf(mat)
    // diagonals stay valid when one edge collapses to a point (cones, dome caps)
    let nrm = cross(sub(c, a), sub(d, b))
    let len = Math.hypot(...nrm)
    if (len < 1e-9) { nrm = out; len = Math.hypot(...out) || 1 }
    nrm = [nrm[0] / len, nrm[1] / len, nrm[2] / len]
    const flip = dot(nrm, out) < 0
    if (flip) nrm = [-nrm[0], -nrm[1], -nrm[2]]
    const col = rgb(hex)
    const k = g.p.length / 3
    g.p.push(...a, ...b, ...c, ...d)
    g.t.push(...uv)
    for (let q = 0; q < 4; q++) {
      g.n.push(nrm[0], nrm[1], nrm[2])
      g.c.push(col[0], col[1], col[2])
    }
    if (flip) g.i.push(k, k + 2, k + 1, k, k + 3, k + 2)
    else g.i.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }

  private at(f: Frame, u: number, y: number, d: number): V {
    return [f.o[0] + f.u[0] * u + f.d[0] * d, y, -(f.o[1] + f.u[1] * u + f.d[1] * d)]
  }

  /** Box in facade coordinates. `skip` letters drop hidden faces: f front, b back, l left, r right, t top, o bottom. */
  box(mat: string, f: Frame, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, hex = '#ffffff', skip = 'b') {
    const A = (u: number, y: number, d: number) => this.at(f, u, y, d)
    const D: V = [f.d[0], 0, -f.d[1]]
    const U: V = [f.u[0], 0, -f.u[1]]
    const neg = (v: V): V => [-v[0], -v[1], -v[2]]
    if (!skip.includes('f')) this.quad(mat, A(u0, y0, d1), A(u1, y0, d1), A(u1, y1, d1), A(u0, y1, d1), D, hex, [u0, y0, u1, y0, u1, y1, u0, y1])
    if (!skip.includes('b')) this.quad(mat, A(u0, y0, d0), A(u1, y0, d0), A(u1, y1, d0), A(u0, y1, d0), neg(D), hex, [u0, y0, u1, y0, u1, y1, u0, y1])
    if (!skip.includes('l')) this.quad(mat, A(u0, y0, d0), A(u0, y0, d1), A(u0, y1, d1), A(u0, y1, d0), neg(U), hex, [d0, y0, d1, y0, d1, y1, d0, y1])
    if (!skip.includes('r')) this.quad(mat, A(u1, y0, d0), A(u1, y0, d1), A(u1, y1, d1), A(u1, y1, d0), U, hex, [d0, y0, d1, y0, d1, y1, d0, y1])
    if (!skip.includes('t')) this.quad(mat, A(u0, y1, d0), A(u1, y1, d0), A(u1, y1, d1), A(u0, y1, d1), [0, 1, 0], hex, [u0, d0, u1, d0, u1, d1, u0, d1])
    if (!skip.includes('o')) this.quad(mat, A(u0, y0, d0), A(u1, y0, d0), A(u1, y0, d1), A(u0, y0, d1), [0, -1, 0], hex, [u0, d0, u1, d0, u1, d1, u0, d1])
  }

  /** Flat panel parallel to the facade. */
  panel(mat: string, f: Frame, u0: number, u1: number, y0: number, y1: number, d: number, hex = '#ffffff') {
    this.box(mat, f, u0, u1, y0, y1, d, d, hex, 'blrto')
  }

  /** Vertical panel between two arbitrary facade points (used for the angled balcony glass). */
  span(mat: string, f: Frame, p: [number, number], q: [number, number], y0: number, y1: number, hex = '#ffffff') {
    const a = this.at(f, p[0], y0, p[1])
    const b = this.at(f, q[0], y0, q[1])
    const c = this.at(f, q[0], y1, q[1])
    const d = this.at(f, p[0], y1, p[1])
    const l = Math.hypot(q[0] - p[0], q[1] - p[1])
    this.quad(mat, a, b, c, d, [f.d[0], 0, -f.d[1]], hex, [0, y0, l, y0, l, y1, 0, y1])
  }

  /** Extruded polygon given in facade (u, d) coordinates. */
  slab(mat: string, f: Frame, poly: [number, number][], y0: number, y1: number, hex = '#ffffff', skip = '') {
    this.prism(mat, poly.map(([u, d]) => [f.o[0] + f.u[0] * u + f.d[0] * d, f.o[1] + f.u[1] * u + f.d[1] * d] as EN), y0, y1, hex, skip)
  }

  /** Extruded polygon in east/north metres. skip: t top, o bottom, s sides. */
  prism(mat: string, poly: EN[], y0: number, y1: number, hex = '#ffffff', skip = '', topHex = hex, topMat = mat) {
    const area = poly.reduce((s, p, i) => {
      const q = poly[(i + 1) % poly.length]
      return s + p[0] * q[1] - q[0] * p[1]
    }, 0)
    const pts = area < 0 ? [...poly].reverse() : poly
    if (!skip.includes('s')) {
      let run = 0
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length]
        const l = Math.hypot(q[0] - p[0], q[1] - p[1])
        if (l < 1e-4) return
        const out: V = [(q[1] - p[1]) / l, 0, (q[0] - p[0]) / l]
        this.quad(mat, [p[0], y0, -p[1]], [q[0], y0, -q[1]], [q[0], y1, -q[1]], [p[0], y1, -p[1]], out, hex, [run, y0, run + l, y0, run + l, y1, run, y1])
        run += l
      })
    }
    if (!skip.includes('t')) this.cap(topMat, pts, y1, 1, topHex)
    if (!skip.includes('o')) this.cap(mat, pts, y0, -1, hex)
  }

  /** Horizontal polygon, UVs in metres. */
  cap(mat: string, poly: EN[], y: number, dir: 1 | -1 = 1, hex = '#ffffff') {
    const g = this.buf(mat)
    const col = rgb(hex)
    const v = poly.map((p) => new Vector2(p[0], p[1]))
    const pts = ShapeUtils.isClockWise(v) ? v.reverse() : v
    const tris = ShapeUtils.triangulateShape(pts, [])
    const k = g.p.length / 3
    for (const p of pts) {
      g.p.push(p.x, y, -p.y)
      g.n.push(0, dir, 0)
      g.t.push(p.x, p.y)
      g.c.push(col[0], col[1], col[2])
    }
    for (const [a, b, c] of tris) dir > 0 ? g.i.push(k + a, k + b, k + c) : g.i.push(k + a, k + c, k + b)
  }

  /** Axis-aligned box in east/north metres. */
  cube(mat: string, e0: number, e1: number, n0: number, n1: number, y0: number, y1: number, hex = '#ffffff', skip = 'o', topMat = mat, topHex = hex) {
    this.prism(mat, [[Math.min(e0, e1), Math.min(n0, n1)], [Math.max(e0, e1), Math.min(n0, n1)], [Math.max(e0, e1), Math.max(n0, n1)], [Math.min(e0, e1), Math.max(n0, n1)]], y0, y1, hex, skip, topHex, topMat)
  }

  cylinder(mat: string, e: number, n: number, r: number, y0: number, y1: number, hex = '#ffffff', seg = 20, skip = 'o') {
    this.prism(mat, circle(e, n, r, seg), y0, y1, hex, skip)
  }

  build() {
    const out: { key: string; mat: string; evidence: Evidence; geometry: BufferGeometry }[] = []
    for (const [key, b] of this.bufs) {
      const g = new BufferGeometry()
      g.setAttribute('position', new BufferAttribute(new Float32Array(b.p), 3))
      g.setAttribute('normal', new BufferAttribute(new Float32Array(b.n), 3))
      g.setAttribute('uv', new BufferAttribute(new Float32Array(b.t), 2))
      g.setAttribute('color', new BufferAttribute(new Float32Array(b.c), 3))
      const count = b.p.length / 3
      g.setIndex(new BufferAttribute(count > 65535 ? new Uint32Array(b.i) : new Uint16Array(b.i), 1))
      g.computeBoundingSphere()
      const [mat, evi] = key.split('|')
      out.push({ key, mat, evidence: Number(evi) as Evidence, geometry: g })
    }
    this.bufs.clear()
    return out
  }
}

export function circle(e: number, n: number, r: number, seg = 24): EN[] {
  return Array.from({ length: seg }, (_, i) => [e + Math.cos((i / seg) * Math.PI * 2) * r, n + Math.sin((i / seg) * Math.PI * 2) * r] as EN)
}

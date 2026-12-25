/**
 * Local survey frame. Origin 3.9007267 N, 103.3649545 E.
 * e = metres east, n = metres north, y = metres above courtyard level.
 * three.js axes: x = east, y = up, z = south.
 */
export const ORIGIN = { lat: 3.9007267, lon: 103.3649545 }

export type EN = [e: number, n: number]
export type EYN = [e: number, y: number, n: number]


/** Symmetry axis of the twin blocks (measured: courtyard faces at n = -18.5 and n = 66.6). */
export const AXIS_N = 24.3

export const FLOORS = 15
/** Floor-to-floor height scaled from photographs (derived, about ±5 %). */
export const FH = 3.2
export const ROOF_Y = FLOORS * FH

/** Deterministic pseudo random generator so the scene is identical on every visit. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

export function inPoly(e: number, n: number, poly: readonly (readonly number[])[]) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > n !== yj > n && e < ((xj - xi) * (n - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

export function distToPath(e: number, n: number, pts: readonly (readonly number[])[]) {
  let best = Infinity
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]
    const [bx, by] = pts[i]
    const dx = bx - ax
    const dy = by - ay
    const l = dx * dx + dy * dy || 1
    const t = clamp(((e - ax) * dx + (n - ay) * dy) / l, 0, 1)
    best = Math.min(best, Math.hypot(e - ax - dx * t, n - ay - dy * t))
  }
  return best
}

import raw from './geo.json'
import type { EN } from '../lib/frame'

export interface GeoBuilding { id: string; kind: string; tourism: string | null; name: string | null; levels: number; pts: EN[] }
export interface GeoRoad { kind: string; name: string | null; w: number; pts: EN[] }
export interface GeoArea { kind: string; name: string | null; pts: EN[] }
export interface GeoWater { kind: string; area: boolean; pts: EN[] }
interface Geo { origin: [number, number]; buildings: GeoBuilding[]; roads: GeoRoad[]; areas: GeoArea[]; pools: EN[][]; coast: EN[][]; water: GeoWater[] }

/** OpenStreetMap context around the site, converted by scripts/build-geo.py. © OpenStreetMap contributors, ODbL. */
export const geo = raw as unknown as Geo

const coast = geo.coast.flat().filter((p) => p[1] > -900 && p[1] < 1300).sort((a, b) => a[1] - b[1])

/** Easting of the mapped coastline at a given northing (smoothed). */
export function coastE(n: number) {
  let s = 0
  let w = 0
  for (const [e, y] of coast) {
    const k = Math.exp(-(((y - n) / 130) ** 2))
    s += e * k
    w += k
  }
  return w > 1e-6 ? s / w : n > 0 ? 250 : 190
}

export const SEA_LEVEL = -2.35

const S = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Terrain height. Site platform at 0, beach berm at about -1.4, sloping under the sea past the mapped coastline. */
export function groundY(e: number, n: number) {
  const x = e - coastE(n)
  let y = -0.14
  const site = n > -92 && n < 200
  const drop = site ? S(73.500, 76, e) : S(-95, -70, x)
  y -= 1.28 * drop
  y -= 0.95 * S(-62, 4, x) + 2.4 * S(4, 90, x) + 6 * S(90, 700, x)
  y += 0.16 * Math.sin(e * 0.31 + n * 0.12) * Math.sin(n * 0.21) * S(-80, -66, x) * (1 - S(-45, -20, x))
  return y
}

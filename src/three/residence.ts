import { AXIS_N, FH, FLOORS, ROOF_Y, rng, type EN } from '../lib/frame'
import { GeoBuilder, type Evidence, type Frame } from './builder'

/**
 * TimurBay Seafront Residence, reconstructed procedurally.
 *
 * Plan geometry follows the OpenStreetMap footprints (ways 1585374167, 1585374168, 1585374170) checked against
 * aerial imagery. Facade bays, the 3-orange / 1-grey storey rhythm, sawtooth sea-facing balconies, chamfered
 * lift-lobby corners and the rectangular portal lobby are counted from the drone and site photographs in
 * Architecture Malaysia 34-3 and the operator's gallery.
 */

const WHITE = '#f2f1ed'
const SOFT = '#dcdedd'
const MID = '#7b8089'
const GREY = '#666c76'
const DARK = '#3a424c'
const NAVY = '#27313e'
const FRAME = '#20272e'
const TILE = '#7f766a'
const CREAM = '#e6c79c'
const ORANGE = ['#ee7429', '#f28d4c', '#ec6d22', '#f3a068']
const GLASS = ['#33505e', '#2a4350', '#3d5c68', '#4a6a74', '#24394a']
const CURTAIN = ['#93a4a8', '#a9b4b4', '#7f959c']
const WARM = ['#ffcf8a', '#ffd9a3', '#ffc173', '#ffe6bf']

/** Every fourth storey is a grey band: floors 4, 8 and 12 (counted down from the roof in the photographs). */
const isBand = (f: number) => f % 4 === 3

type Col = { t: 'balc' | 'ac' | 'orange' | 'winG' | 'wall1' | 'wall2' | 'void' | 'frame' | 'accent' | 'fin' | 'corner'; w: number }

function fit(cols: Col[], total: number): (Col & { u0: number; u1: number })[] {
  const k = total / cols.reduce((s, c) => s + c.w, 0)
  let u = 0
  return cols.map((c) => {
    const u0 = u
    u += c.w * k
    return { ...c, u0, u1: u }
  })
}

export function buildResidence() {
  const b = new GeoBuilder()
  const r = rng(2019)
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)]

  const opening = (f: Frame, u0: number, u1: number, y0: number, y1: number, d: number, leaves: number, litChance = 0.36) => {
    b.box('dark', f, u0, u1, y0, y1, d, d + 0.07, FRAME)
    const lit = r() < litChance
    const warm = pick(WARM)
    const w = (u1 - u0 - 0.08) / leaves
    for (let i = 0; i < leaves; i++) {
      const a = u0 + 0.06 + i * w
      const c = r() < 0.28 ? pick(CURTAIN) : pick(GLASS)
      b.panel('glass', f, a, a + w - 0.05, y0 + 0.06, y1 - 0.06, d + 0.08, c)
      if (lit) b.panel('glow', f, a, a + w - 0.05, y0 + 0.06, y1 - 0.06, d + 0.09, warm)
    }
  }
  const acUnit = (f: Frame, u: number, y: number, d: number) => b.box('paint', f, u, u + 0.85, y + 0.08, y + 0.72, d, d + 0.34, '#d5d8d9')

  /** Regular facade: columns repeated over storeys, recess `rec` metres deep. */
  const facade = (f: Frame, cols: Col[], total: number, rec: number, from: number, skin: 'white' | 'dark') => {
    const edge = skin === 'white' ? WHITE : DARK
    const back = skin === 'white' ? WHITE : '#d9d7cf'
    for (const c of fit(cols, total)) {
      const { u0, u1 } = c
      const w = u1 - u0
      const yb = from * FH
      if (c.t === 'orange' || c.t === 'winG' || c.t === 'wall1' || c.t === 'wall2' || c.t === 'frame' || c.t === 'accent' || c.t === 'fin' || c.t === 'corner') {
        const base = c.t === 'winG' || c.t === 'accent' ? MID : c.t === 'fin' || c.t === 'corner' ? SOFT : c.t === 'orange' ? GREY : WHITE
        b.box('paint', f, u0, u1, yb, ROOF_Y, -rec, c.t === 'fin' ? 0.35 : 0, base, 'bot')
      }
      for (let l = from; l < FLOORS; l++) {
        const y = l * FH
        const band = isBand(l)
        switch (c.t) {
          case 'orange':
            if (!band) for (let k = 0; k < 4; k++) b.box('paint', f, u0, u1, y + (k * FH) / 4, y + ((k + 1) * FH) / 4, 0, 0.1, ORANGE[(k + l) % 4], k === 0 ? 'b' : 'bo')
            break
          case 'winG': {
            if (!band) b.panel('paint', f, u0, u1, y + 2.62, y + FH, 0.015, WHITE)
            opening(f, u0 + 0.14, u1 - 0.14, y + 0.85, y + 2.5, 0.01, 2)
            b.box('paint', f, u0, u1, y + 2.55, y + 2.67, 0, band ? 0.5 : 0.3, WHITE)
            break
          }
          case 'wall1':
            opening(f, u0 + w * 0.2, u1 - w * 0.12, y + 0.85, y + 2.5, 0.01, 2)
            if (band) b.box('paint', f, u0, u1 + 0.3, y + 2.6, y + 2.74, 0, 0.45, WHITE)
            if (band) b.box('paint', f, u0, u1 + 0.3, y + 0.55, y + 0.69, 0, 0.45, WHITE)
            break
          case 'wall2': {
            const g = w * 0.07
            const ww = (w - 3 * g) / 2
            opening(f, u0 + g, u0 + g + ww, y + 0.85, y + 2.5, 0.01, 2)
            opening(f, u0 + 2 * g + ww, u1 - g, y + 0.85, y + 2.5, 0.01, 2)
            break
          }
          case 'balc': {
            b.box('paint', f, u0, u1, y - 0.24, y + 0.02, -rec, 0.06, edge, 'blr')
            opening(f, u0 + 0.4, u1 - 0.35, y + 0.04, y + 2.35, -rec + 0.01, 2, 0.42)
            b.panel('balustrade', f, u0 + 0.08, u1 - 0.08, y + 0.08, y + 1.1, -0.02, '#d9fbf4')
            b.panel('dark', f, u0 + 0.05, u1 - 0.05, y + 1.08, y + 1.14, 0, '#aeb6ba')
            break
          }
          case 'ac': {
            b.box('paint', f, u0, u1, y - 0.18, y, -rec * 0.7, 0, edge, 'blr')
            b.panel('dark', f, u0, u1, y, y + FH - 0.18, -rec * 0.7, skin === 'white' ? '#4d555e' : '#2b323a')
            acUnit(f, u0 + Math.max(0.05, (w - 0.85) / 2), y, -rec * 0.6)
            b.panel('bars', f, u0, u1, y, band ? y + 1.05 : y + FH - 0.18, -0.05, '#262c33')
            break
          }
          case 'void': {
            b.box('paint', f, u0, u1, y - 0.24, y, -rec * 1.6, 0.05, WHITE, 'blr')
            b.panel('dark', f, u0, u1, y, y + FH - 0.24, -0.35, '#30373f')
            b.panel('bars', f, u0, u1, y, y + FH - 0.24, -0.08, '#1f252b')
            break
          }
          case 'frame': {
            opening(f, u0 + 0.35, u1 - 0.3, y + 0.75, y + 2.6, 0.02, 2)
            if (band) {
              b.panel('paint', f, u0, u1, y, y + FH, 0.012, MID)
              b.box('paint', f, u0, u1, y + 0.35, y + 0.55, 0, 0.55, WHITE)
              b.box('paint', f, u0, u1, y + 2.75, y + 2.95, 0, 0.55, WHITE)
              b.box('paint', f, u0, u0 + 0.18, y + 0.55, y + 2.75, 0, 0.55, WHITE)
              b.box('paint', f, u1 - 0.18, u1, y + 0.55, y + 2.75, 0, 0.55, WHITE)
            } else {
              b.box('paint', f, u0, u1, y - 0.1, y + 0.12, 0, 0.22, WHITE)
              b.box('paint', f, u0, u0 + 0.16, y + 0.12, y + FH - 0.1, 0, 0.22, WHITE)
            }
            break
          }
          case 'accent':
            b.panel('paint', f, u0 + w * 0.36, u0 + w * 0.64, y + 0.7, y + 2.75, 0.02, CREAM)
            b.panel('glass', f, u0 + w * 0.4, u0 + w * 0.6, y + 2.8, y + 3.12, 0.02, '#26343e')
            break
          case 'corner':
            if (band) b.panel('paint', f, u0, u1, y, y + FH, 0.012, MID)
            break
          case 'fin':
            break
        }
      }
      // slim vertical fins between bays
      if (c.t === 'balc' || c.t === 'void' || c.t === 'ac') {
        b.box('paint', f, u0 - 0.09, u0 + 0.09, yb, ROOF_Y, -rec, 0.12, edge, 'bto')
        b.box('paint', f, u1 - 0.09, u1 + 0.09, yb, ROOF_Y, -rec, 0.12, edge, 'bto')
      }
    }
    void back
  }

  /** Sea-raked balconies: the outer edge of each bay slopes from 2.3 m to 1.05 m so every unit looks at the sea. */
  const sawtooth = (f: Frame) => {
    const SHALLOW = 1.05
    const DEEP = 2.3
    type Bay = { t: 'ac' | 'tooth' | 'pil' | 'div' | 'fin' | 'lobby' | 'gap'; w: number }
    const bays: Bay[] = [
      { t: 'fin', w: 0.25 }, { t: 'ac', w: 1.9 }, { t: 'tooth', w: 3.1 }, { t: 'pil', w: 0.85 },
      { t: 'tooth', w: 3 }, { t: 'ac', w: 1.65 }, { t: 'div', w: 0.15 }, { t: 'ac', w: 1.65 }, { t: 'tooth', w: 3 }, { t: 'pil', w: 0.85 },
      { t: 'tooth', w: 3 }, { t: 'ac', w: 1.65 }, { t: 'div', w: 0.15 }, { t: 'ac', w: 1.65 }, { t: 'tooth', w: 3 }, { t: 'fin', w: 0.35 },
      { t: 'lobby', w: 2.9 },
      { t: 'fin', w: 0.35 }, { t: 'pil', w: 0.7 }, { t: 'tooth', w: 2.6 }, { t: 'ac', w: 1.5 }, { t: 'fin', w: 0.25 },
      { t: 'gap', w: 1.4 },
    ]
    const k = 36.5 / bays.reduce((s, q) => s + q.w, 0)
    let u = 0
    bays.forEach((bay, i) => {
      const u0 = u
      const u1 = (u += bay.w * k)
      const prev = bays[i - 1]?.t
      if (bay.t === 'pil') b.box('paint', f, u0, u1, 3.5, ROOF_Y, 0, DEEP + 0.08, NAVY, 'bt')
      if (bay.t === 'div') b.box('paint', f, u0, u1, 3.5, ROOF_Y, 0, SHALLOW + 0.08, NAVY, 'bt')
      if (bay.t === 'fin') b.box('paint', f, u0, u1, 0, ROOF_Y, 0, prev === 'tooth' ? DEEP - 0.6 : DEEP - 0.2, WHITE, 'bt')
      for (let l = 0; l < FLOORS; l++) {
        const y = l * FH + (l === 0 ? 0.35 : 0)
        if (bay.t === 'tooth') {
          b.slab('paint', f, [[u0, 0], [u1, 0], [u1, SHALLOW], [u0, DEEP]], y - 0.26, y, WHITE)
          b.slab('paint', f, [[u0, 0], [u1, 0], [u1, SHALLOW - 0.14], [u0, DEEP - 0.14]], y, y + 0.012, TILE, 'os')
          opening(f, u0 + 0.25, u1 - 0.3, y + 0.03, y + 2.4, 0.01, 2, 0.42)
          b.span('balustrade', f, [u0 + 0.04, DEEP - 0.06], [u1, SHALLOW - 0.06], y + 0.05, y + 1.1, '#c9f5ee')
          b.span('dark', f, [u0 + 0.04, DEEP - 0.04], [u1, SHALLOW - 0.04], y + 1.08, y + 1.14, '#8e989d')
          if (prev === 'ac') b.span('balustrade', f, [u0 + 0.03, SHALLOW], [u0 + 0.05, DEEP - 0.06], y + 0.05, y + 1.1, '#c9f5ee')
        }
        if (bay.t === 'ac') {
          b.slab('paint', f, [[u0, 0], [u1, 0], [u1, SHALLOW], [u0, SHALLOW]], y - 0.26, y, WHITE)
          b.slab('paint', f, [[u0, 0], [u1, 0], [u1, SHALLOW - 0.14], [u0, SHALLOW - 0.14]], y, y + 0.012, TILE, 'os')
          b.panel('bars', f, u0, u1, y, y + 1.08, SHALLOW - 0.04, '#171c22')
          b.panel('dark', f, u0 + 0.5, u0 + 1.15, y + 0.05, y + 2.05, 0.02, '#262e36')
          acUnit(f, u1 - 1.0, y, 0.3)
        }
        if (bay.t === 'lobby') {
          b.box('paint', f, u0, u1, y - 0.24, y, -3.1, 0.1, WHITE, 'blr')
          b.panel('dark', f, u0, u1, y, y + FH - 0.24, -2.9, '#2a323c')
          b.panel('glow', f, u0 + 0.3, u1 - 0.3, y + 2.3, y + 2.75, -2.88, WARM[2])
          for (let s = 0; s < 4; s++) b.panel('dark', f, u0, u1, y + 0.14 + s * 0.27, y + 0.29 + s * 0.27, 0.02, NAVY)
        }
        if (bay.t === 'gap') {
          b.panel('glass', f, u0 + 0.35, u1 - 0.35, y + 1.2, y + 2.3, -1.58, GLASS[1])
          b.box('dark', f, u0 + 0.28, u1 - 0.28, y + 1.1, y + 2.4, -1.6, -1.6 + 0.02, FRAME)
        }
      }
    })
  }

  for (const sgn of [-1, 1] as const) {
    const n = (m: number) => AXIS_N + sgn * m
    const en = (pts: [number, number][]): EN[] => pts.map(([e, m]) => [e, n(m)])
    const V = (evi: Evidence) => { b.evi = evi }

    /* ------------------------------------------------ core volumes */
    V(0)
    b.prism('paint', en([[4.7, 8.7], [4.7, 51.1], [-12.8, 51.1], [-12.8, 20.1], [-6, 20.1], [-6, 18.8], [-11, 18.8], [-11, 8.7]]), 0, ROOF_Y, WHITE, 'ot')
    b.prism('paint', en([
      [4.7, 39.6], [6.3, 39.6], [13, 45.4], [40, 45.4], [40, 48.5], [43, 48.5], [43, 45.4], [48.3, 45.4], [48.3, 47], [49.7, 47],
      [49.7, 63.6], [48.3, 63.6], [48.3, 65.2], [43, 65.2], [43, 62.1], [40, 62.1], [40, 65.2], [-1.6, 65.2], [-1.6, 54.8], [-3, 54.8], [-3, 51.1], [4.7, 51.1],
    ]), 0, ROOF_Y, WHITE, 'ot')
    b.prism('paint', en([[49.7, 44], [55.7, 44], [55.7, 66.6], [49.7, 66.6]]), 0, ROOF_Y, WHITE, 'ot')

    /* ------------------------------------------------ roof plate + parapet */
    const roof = en([
      [6.5, 8.5], [6.5, 39.5], [13.1, 45.2], [13.1, 42.9], [40.1, 42.9], [40.1, 48.2], [42.9, 48.2], [42.9, 42.9], [48.4, 42.9], [48.4, 47], [49.6, 47], [49.6, 43.8], [57.8, 43.8],
      [57.8, 66.8], [49.6, 66.8], [49.6, 63.6], [48.4, 63.6], [48.4, 67.7], [42.9, 67.7], [42.9, 62.4], [40.1, 62.4], [40.1, 67.7], [-1.7, 67.7], [-1.7, 54.9], [-3.1, 54.9], [-3.1, 51.3], [-14.6, 51.3],
      [-14.6, 20], [-6, 20], [-6, 18.9], [-12.8, 18.9], [-12.8, 8.5],
    ])
    b.prism('paint', roof, ROOF_Y - 0.25, ROOF_Y + 0.15, WHITE, '', '#cbbfae', 'gravel')
    parapet(b, roof, 0.24, ROOF_Y + 0.15, ROOF_Y + 1.35, WHITE)

    /* ------------------------------------------------ courtyard-side leg (facing the sea) */
    const legEast: Frame = { o: [6.3, n(8.7)], u: [0, sgn], d: [1, 0] }
    facade(legEast, [
      { t: 'wall1', w: 2 }, { t: 'ac', w: 1 }, { t: 'orange', w: 1.1 }, { t: 'winG', w: 1.65 }, { t: 'balc', w: 3.35 }, { t: 'void', w: 2.7 }, { t: 'balc', w: 3.4 },
      { t: 'winG', w: 1.7 }, { t: 'orange', w: 1.1 }, { t: 'ac', w: 1.1 }, { t: 'wall2', w: 4.1 }, { t: 'ac', w: 1.05 }, { t: 'orange', w: 1.1 }, { t: 'winG', w: 1.7 }, { t: 'balc', w: 3.6 },
    ], 30.9, 1.6, 1, 'white')
    // ground floor under the canopy
    b.box('paint', legEast, 0, 30.9, 0, FH, -1.6, 0, WHITE, 'bt')
    for (let i = 0; i < 7; i++) opening(legEast, 1.4 + i * 4.2, 4.2 + i * 4.2, 0.1, 2.6, 0.01, 3, 0.8)

    /* ------------------------------------------------ road-side leg */
    V(0)
    const legWest: Frame = { o: [-14.4, n(20.1)], u: [0, sgn], d: [-1, 0] }
    const pair: Col[] = [{ t: 'ac', w: 0.85 }, { t: 'balc', w: 3.15 }, { t: 'balc', w: 3.15 }, { t: 'ac', w: 0.85 }]
    facade(legWest, [{ t: 'orange', w: 0.8 }, ...pair, { t: 'orange', w: 1.5 }, ...pair, { t: 'orange', w: 1.5 }, ...pair, { t: 'orange', w: 0.8 }], 31, 1.6, 1, 'dark')
    for (let l = 1; l <= FLOORS; l++) b.box('paint', legWest, 0, 31, l * FH - 0.3, l * FH + 0.03, -0.3, 0.1, DARK, 'blr')
    b.box('paint', legWest, 0, 31, 0, FH, -1.6, 0, SOFT, 'b')
    const legWestIn: Frame = { o: [-12.6, n(8.7)], u: [0, sgn], d: [-1, 0] }
    facade(legWestIn, [{ t: 'winG', w: 2.2 }, { t: 'ac', w: 1.3 }, { t: 'orange', w: 1.2 }, { t: 'winG', w: 1.7 }, { t: 'balc', w: 3.6 }], 10.1, 1.6, 1, 'white')
    b.box('paint', legWestIn, 0, 10.1, 0, FH, -1.6, 0, WHITE, 'b')
    const slot: Frame = { o: [-6, n(18.8)], u: [0, sgn], d: [-1, 0] }
    for (let l = 1; l < FLOORS; l++) {
      b.box('paint', slot, 0, 1.3, l * FH - 0.2, l * FH, 0, 6.5, SOFT, 'blr')
      b.panel('bars', slot, 0, 1.3, l * FH, l * FH + 1.2, 6.4, '#39424c')
    }

    /* ------------------------------------------------ inner gable facing the other block */
    V(1)
    const inner: Frame = { o: [-12.6, n(8.7)], u: [1, 0], d: [0, -sgn] }
    b.box('paint', inner, 0, 18.9, 0, ROOF_Y, -0.05, 0, WHITE, 'bto')
    for (let l = 2; l < FLOORS; l++) {
      const y = l * FH
      opening(inner, 14.6, 15.9, y + 0.9, y + 2.4, 0.01, 1)
      if (isBand(l)) {
        b.box('paint', inner, 14.1, 18.9, y + 2.5, y + 2.66, 0, 0.6, WHITE)
        b.box('paint', inner, 14.1, 18.9, y + 0.6, y + 0.76, 0, 0.6, WHITE)
        b.box('paint', inner, 14.1, 14.28, y + 0.76, y + 2.5, 0, 0.6, WHITE)
      }
    }

    /* ------------------------------------------------ chamfered lift-lobby corner */
    V(0)
    const cl = Math.hypot(6.7, 5.8)
    const chamfer: Frame = { o: [6.3, n(39.6)], u: [6.7 / cl, (sgn * 5.8) / cl], d: [5.8 / cl, (-sgn * 6.7) / cl] }
    for (let l = 1; l < FLOORS; l++) opening(chamfer, 2.9, 4.5, l * FH + 0.75, l * FH + 2.35, 0.01, 1, 0.7)

    /* ------------------------------------------------ wing: courtyard side and mirrored outer side */
    const court: Frame = { o: [13.2, n(45.4)], u: [1, 0], d: [0, -sgn] }
    sawtooth(court)
    V(2)
    const outer: Frame = { o: [13.2, n(65.2)], u: [1, 0], d: [0, sgn] }
    sawtooth(outer)
    b.box('paint', { o: [-1.6, n(65.2)], u: [1, 0], d: [0, sgn] }, 0, 14.8, 0, ROOF_Y, 0, 0.4, WHITE, 'bto')
    for (let l = 1; l < FLOORS; l++) for (const u of [3, 9.5]) opening({ o: [-1.6, n(65.2)], u: [1, 0], d: [0, sgn] }, u, u + 1.6, l * FH + 0.85, l * FH + 2.4, 0.41, 2)

    /* ------------------------------------------------ sea-end elevation */
    V(0)
    const east: Frame = { o: [57.5, n(44)], u: [0, sgn], d: [1, 0] }
    facade(east, [
      { t: 'corner', w: 0.7 }, { t: 'frame', w: 1.9 }, { t: 'orange', w: 1.6 }, { t: 'accent', w: 2.1 }, { t: 'balc', w: 3.9 }, { t: 'fin', w: 2.3 }, { t: 'balc', w: 3.9 },
      { t: 'accent', w: 2.1 }, { t: 'orange', w: 1.6 }, { t: 'frame', w: 2.3 },
    ], 22.6, 1.8, 0, 'white')
    b.box('paint', east, 12.55, 13.05, 0, ROOF_Y + 1.6, 0.35, 0.6, '#c9cdd0', 'b')

    const ends: [Frame, Evidence][] = [
      [{ o: [49.7, n(44)], u: [1, 0], d: [0, -sgn] }, 0],
      [{ o: [49.7, n(66.6)], u: [1, 0], d: [0, sgn] }, 2],
    ]
    for (const [f, evi] of ends) {
      V(evi)
      b.box('paint', f, 0, 7.8, 0, ROOF_Y, -0.05, 0, WHITE, 'bto')
      for (let l = 0; l < FLOORS; l++) {
        const y = l * FH
        if (isBand(l)) {
          b.box('paint', f, -0.02, 7.85, y, y + FH, 0, 0.12, GREY, 'b')
          opening(f, 2.4, 4.9, y + 0.9, y + 2.35, 0.13, 3)
          opening(f, 6.3, 7.4, y + 0.9, y + 2.35, 0.13, 1)
          b.box('paint', f, 1.9, 7.95, y + 2.45, y + 2.63, 0.1, 0.62, WHITE)
          b.box('paint', f, 4.8, 7.95, y + 0.5, y + 0.66, 0.1, 0.62, WHITE)
        } else {
          for (let k = 0; k < 4; k++) b.box('paint', f, 4.7, 6.2, y + (k * FH) / 4, y + ((k + 1) * FH) / 4, 0, 0.1, ORANGE[(k + l) % 4], 'b')
          opening(f, 2.5, 3.7, y + 0.95, y + 2.45, 0.01, 2)
          b.box('paint', f, 2.4, 3.8, y + 2.5, y + 2.6, 0, 0.35, WHITE)
        }
      }
    }

    /* ------------------------------------------------ logo gable on the road side */
    V(0)
    const gable: Frame = { o: [-1.6, n(54.8)], u: [0, sgn], d: [-1, 0] }
    b.box('paint', gable, 0, 10.6, 0, ROOF_Y + 4.2, -0.5, 0.1, WHITE, 'o')
    const strip: Frame = { o: [-3, n(51.1)], u: [0, sgn], d: [-1, 0] }
    for (let l = 1; l < FLOORS; l++) {
      b.box('dark', strip, 0.2, 3.5, l * FH, l * FH + FH - 0.35, 0, 0.05, FRAME)
      b.panel('glass', strip, 0.35, 1.8, l * FH + 0.1, l * FH + FH - 0.45, 0.06, pick(GLASS))
      b.panel('glass', strip, 1.95, 3.35, l * FH + 0.1, l * FH + FH - 0.45, 0.06, pick(GLASS))
      b.panel('glow', strip, 0.35, 3.35, l * FH + 0.1, l * FH + FH - 0.45, 0.07, WARM[1])
    }

    /* ------------------------------------------------ rooftop plant: tanks behind louvre screens, lift housings */
    V(1)
    const R0 = ROOF_Y + 0.15
    for (const [m0, m1] of [[47.4, 54.2], [58.2, 64.6]]) {
      b.cube('paint', 17, 28.500, n(m0), n(m1), R0 + 0.5, R0 + 3.4, '#e9eceb')
      for (let e = 18.900; e < 28.400; e += 1.92) b.cube('paint', e - 0.03, e + 0.03, n(m0) - 0.04 * sgn, n(m1) + 0.04 * sgn, R0 + 0.5, R0 + 3.44, '#c3c9ca')
    }
    for (const m of [45.8, 66]) {
      const f: Frame = { o: [15, n(m)], u: [1, 0], d: [0, m < 50 ? -sgn : sgn] }
      b.box('dark', f, 0, 15.500, R0, R0 + 3.6, -0.15, 0, NAVY, 'o')
      for (let k = 0; k < 9; k++) b.box('dark', f, 0, 15.5, R0 + 0.3 + k * 0.36, R0 + 0.44 + k * 0.36, 0, 0.12, '#3d4a5a')
    }
    b.cube('paint', 1.500, 10, n(51), n(57.500), R0, R0 + 3.300, WHITE, 'o', 'gravel', '#cbbfae')
    b.cube('dark', 10.4, 12.6, n(50.500), n(53), R0, R0 + 3.1, DARK)
    // white lift-shaft frame above the leg
    b.cube('paint', 1, 6.500, n(20), n(23.200), R0, R0 + 3.900, WHITE)
    b.cube('dark', 6.500, 6.540, n(20.500), n(22.700), R0 + 0.4, R0 + 3.200, DARK)
    b.cube('paint', -11.800, -8.500, n(17.200), n(20.300), R0, R0 + 3.200, WHITE)

    /* ------------------------------------------------ ground canopy along the courtyard edge */
    V(0)
    b.prism('paint', en([[6.3, 8.7], [10.6, 8.7], [10.6, 42.8], [48.6, 42.8], [48.6, 45.4], [13, 45.4], [6.3, 39.6]]), 3.18, 3.52, WHITE, '', '#4e555c', 'roof')
    V(1)
    for (let m = 11; m < 42; m += 6.1) b.cube('paint', 10.1, 10.5, n(m), n(m + 0.4), 0, 3.2, WHITE)
    for (let e = 14; e < 48.500; e += 6.8) b.cube('paint', e, e + 0.35, n(43), n(43.35), 0, 3.2, WHITE)
    b.prism('concrete', en([[6.3, 8.7], [10.900, 8.7], [10.9, 42.6], [48.8, 42.6], [48.8, 45.4], [13, 45.4], [6.3, 39.6]]), 0, 0.32, '#cfcac1', 'o')
  }

  buildLobby(b)
  buildPodium(b, opening)
  buildArrival(b)
  return b.build()
}

function parapet(b: GeoBuilder, poly: EN[], t: number, y0: number, y1: number, hex: string) {
  const area = poly.reduce((s, p, i) => {
    const q = poly[(i + 1) % poly.length]
    return s + p[0] * q[1] - q[0] * p[1]
  }, 0)
  const pts = area < 0 ? [...poly].reverse() : poly
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]
    const l = Math.hypot(q[0] - p[0], q[1] - p[1])
    const u: EN = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
    b.box('paint', { o: p, u, d: [u[1], -u[0]] }, 0, l, y0, y1, -t, 0, hex, 'o')
  })
}

/** Rectangular portal lobby linking the two legs, open towards the plaza and the sea. */
function buildLobby(b: GeoBuilder) {
  b.evi = 0
  const N0 = 16.4
  const N1 = 33.3
  const H = 8.6
  const f: Frame = { o: [16.6, N0], u: [0, 1], d: [1, 0] }
  const L = N1 - N0
  b.box('paint', f, 0, 0.55, 0, H, -7.5, 0, WHITE, 'b')
  b.box('paint', f, L - 0.55, L, 0, H, -7.5, 0, WHITE, 'b')
  b.box('paint', f, 0, L, H - 0.75, H, -7.5, 0, WHITE, 'bt')
  // roof runs back between the towers to the podium
  b.prism('roof', [[16.6, N0], [16.6, N1], [-14.4, N1 - 0.3], [-14.4, N0 + 0.3]], H - 0.1, H + 0.12, '#565d64', 'o')
  b.box('paint', f, 0.55, L - 0.55, 4.0, 4.35, -20, -5.4, SOFT, 'b')
  // upper-level glazed screen
  b.evi = 1
  b.panel('glass', f, 0.55, L - 0.55, 4.35, H - 0.75, -5.45, '#4b6a74')
  b.panel('glow', f, 0.55, L - 0.55, 4.35, H - 0.75, -5.43, '#ffcf8a')
  for (let i = 0; i <= 13; i++) b.box('dark', f, 0.55 + (i * (L - 1.1)) / 13 - 0.04, 0.55 + (i * (L - 1.1)) / 13 + 0.04, 4.35, H - 0.75, -5.45, -5.3, '#4c5458')
  b.box('dark', f, 0.55, L - 0.55, 6, 6.08, -5.45, -5.3, '#4c5458')
  // through-lobby at ground level
  b.box('stone', f, 0.55, L - 0.55, 0, 0.46, -31, 0.2, '#d8d2c8', 'bo')
  b.panel('paint', f, 0.55, L - 0.55, 0.46, 4, -20, '#4a3d33')
  b.panel('glow', f, 0.55, L - 0.55, 2.6, 4, -19.9, '#ff9f4f')
  b.box('paint', f, 0.5, 0.6, 0.46, 4, -20, -5.4, '#8b7a68', 'b')
  b.box('paint', f, L - 0.6, L - 0.5, 0.46, 4, -20, -5.4, '#8b7a68', 'b')
  for (const n of [N0 + 4.6, N0 + L / 2 - 0.001, N1 - 4.6].filter((_, i) => i !== 1)) for (const e of [10.4, 4.400, -1.500]) b.cylinder('paint', e, n, 0.5, 0.46, 4, WHITE, 18, 'ot')
  for (let i = 0; i < 7; i++) for (const s of [2.4, L - 2.4]) b.box('dark', f, s - 0.6 + i * 0.2, s - 0.52 + i * 0.2, 0.46, 3.9, -7.6, -7.4, '#3b2f29')
  // plaza with perimeter steps
  b.evi = 0
  b.cube('stone', 16.6, 26.2, 14.4, 34.700, 0, 0.45, '#efe7e0')
  b.cube('stone', 16.6, 26.55, 14.05, 35.050, 0, 0.3, '#d8cfc7')
  b.cube('stone', 16.6, 26.9, 13.7, 35.4, 0, 0.15, '#c9c0b8')
}

/** Four-storey podium car park with shopfronts, plus the lower facility block to the south. */
function buildPodium(b: GeoBuilder, opening: (f: Frame, u0: number, u1: number, y0: number, y1: number, d: number, leaves: number, lit?: number) => void) {
  const E0 = -60
  const E1 = -21.5
  const N0 = -77
  const N1 = 64
  const G = 4.7
  const S = 3.05
  const TOP = G + 3 * S
  b.evi = 0
  // interior mass set back behind the open facade grid
  b.cube('paint', E0 + 5, E1, N0 + 0.3, N1 - 0.3, 0, TOP, '#c9cbca')
  const f: Frame = { o: [E0, N1], u: [0, -1], d: [-1, 0] }
  const L = N1 - N0
  const bays = 34
  const bw = L / bays
  for (let l = 0; l <= 3; l++) b.box('paint', f, 0, L, G + l * S - 0.55, G + l * S + 0.12, -5, 0, WHITE)
  b.box('paint', f, 0, L, TOP - 0.55, TOP + 1.05, -0.4, 0.05, WHITE, '')
  for (let i = 0; i <= bays; i++) {
    const u = i * bw
    b.box('paint', f, Math.max(0, u - 0.22), Math.min(L, u + 0.22), G, TOP, -0.7, 0.02, WHITE, 'bto')
    if (i === bays) continue
    for (let l = 0; l < 3; l++) {
      const y = G + l * S
      b.panel('paint', f, u + 0.2, u + bw - 0.2, y + 0.1, y + 0.95, -0.35, '#8d8a80')
      if ((i + l * 5) % 6 === 1 || i % 6 === 2) b.panel('paint', f, u + 0.5, u + bw * 0.62, y + 0.1, y + 2.1, -0.3, '#6f7a37')
      b.panel('dark', f, u + 0.2, u + bw - 0.2, y + 0.95, y + S - 0.55, -4.6, '#3a3d40')
    }
  }
  // shopfront storey
  b.evi = 1
  b.box('paint', f, 0, L, 3.5, 4.15, -2, 2.8, WHITE)
  b.panel('glass', f, 0, L, 0.1, 3.5, -2.4, '#3b515c')
  for (let i = 0; i <= bays; i++) b.box('paint', f, i * bw - 0.18 < 0 ? 0 : i * bw - 0.18, Math.min(L, i * bw + 0.18), 0, 3.5, -2.4, 0.1, SOFT, 'bto')
  for (const i of [2, 3, 9, 14, 19, 24, 29]) b.box('paint', f, i * bw + 0.3, (i + 1) * bw - 0.3, 0.1, 3.3, -2.35, -2.2, '#ef7a2c')
  for (let i = 0; i < bays; i += 2) b.panel('glow', f, i * bw + 0.4, (i + 1) * bw - 0.4, 0.4, 3, -2.38, '#ffdca6')

  // twin shallow gables with service housings
  b.evi = 0
  const ridge = (e0: number, e1: number) => {
    const em = (e0 + e1) / 2
    const y0 = TOP + 0.3
    const y1 = TOP + 1.8
    const q = (a: number, ya: number, c: number, yc: number, out: [number, number, number]) =>
      b.quad('roof', [a, ya, -N0], [a, ya, -N1], [c, yc, -N1], [c, yc, -N0], out, '#4b5157', [0, 0, L, 0, L, 8, 0, 8])
    q(e0, y0, em, y1, [-0.2, 1, 0])
    q(em, y1, e1, y0, [0.2, 1, 0])
    for (const n of [N0, N1]) b.quad('paint', [e0, TOP - 0.3, -n], [e1, TOP - 0.3, -n], [e1, y0, -n], [em, y1, -n], [0, 0, n === N0 ? 1 : -1], WHITE)
  }
  ridge(E0 + 0.4, -40.6)
  ridge(-40.400, E1)
  b.cube('paint', -40.75, -40.25, N0, N1, TOP, TOP + 1.2, WHITE)
  b.evi = 1
  for (const n of [55, 13.500, -36, -62]) b.cube('paint', -45, -36, n - 1.4, n + 1.4, TOP, TOP + 3.3, WHITE)
  b.evi = 2
  for (const [n, d] of [[N1, 1], [N0, -1]] as const) {
    const g: Frame = { o: [E0, n], u: [1, 0], d: [0, d] }
    b.box('paint', g, 0, E1 - E0, 0, TOP, -0.4, 0, WHITE, 'b')
    for (let l = 0; l < 3; l++) b.panel('bars', g, 4, E1 - E0 - 2, G + l * S + 0.4, G + l * S + 2.2, 0.03, '#59616a')
  }

  // link between podium and towers + multi-purpose hall + lower facility block
  b.evi = 1
  b.cube('concrete', E1, -14.4, N0, 64, 0, 9.4, '#c5c4bf', 'o', 'gravel')
  b.cube('paint', -31, -4.500, -62, -33, 9, 21.500, WHITE, 'o', 'gravel', '#cbbfae')
  b.evi = 0
  b.cube('paint', -14.4, 29.300, -76.9, -44.500, 0, 12.6, '#e6e5e1', 'o', 'roof', '#565d64')
  b.evi = 2
  const s: Frame = { o: [-14.4, -76.9], u: [1, 0], d: [0, -1] }
  for (let i = 0; i < 9; i++) for (let l = 0; l < 3; l++) opening(s, 1.6 + i * 4.8, 4.9 + i * 4.8, 1 + l * 4, 3.4 + l * 4, 0.01, 3)
  const se: Frame = { o: [29.3, -76.9], u: [0, 1], d: [1, 0] }
  for (let i = 0; i < 6; i++) for (let l = 0; l < 3; l++) opening(se, 1.4 + i * 5.2, 5 + i * 5.2, 1 + l * 4, 3.4 + l * 4, 0.01, 3)
  // covered parking along the southern boundary
  b.evi = 0
  b.cube('roof', -52, 48, -88.8, -84, 3, 3.18, '#50575e', '')
  b.cube('roof', 35, 47, -82.500, -58, 3, 3.18, '#50575e', '')
  b.evi = 1
  for (let e = -50; e <= 47; e += 5) b.cube('dark', e, e + 0.16, -86.500, -86.34, 0, 3, '#dfe2e3')
  for (let n = -81; n < -58; n += 5.5) for (const e of [36, 45.800]) b.cube('dark', e, e + 0.16, n, n + 0.16, 0, 3, '#dfe2e3')
}

/** Porte-cochere, guard house and substation at the north-west entrance. */
function buildArrival(b: GeoBuilder) {
  b.evi = 0
  const e0 = -29, e1 = -11, n0 = 74, n1 = 90
  b.cube('dark', e0, e1, n0, n1, 5.6, 6.7, '#4a5259', '', 'roof', '#525960')
  b.evi = 1
  b.cube('glass', e0 + 5, e1 - 5, n0 + 5, n1 - 5, 6.7, 6.95, '#9db7bd')
  for (const e of [e0 + 1, e1 - 1]) for (const n of [n0 + 1.200, (n0 + n1) / 2, n1 - 1.200]) b.cylinder('paint', e, n, 0.42, 0, 5.6, WHITE, 16, 'ot')
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) b.cube('glow', e0 + 2.500 + i * 4, e0 + 3.2 + i * 4, n0 + 2.4 + k * 3.6, n0 + 3.1 + k * 3.6, 5.52, 5.58, '#ffe2b0', '')
  // boom gates + guard house
  b.cube('paint', -52, -48.500, 78, 82, 0, 3, WHITE)
  b.cube('glass', -52.05, -48.45, 77.95, 82.05, 1, 2.2, '#34505c', 'ot')
  b.cube('dark', -53, -47.500, 77, 83, 3, 3.25, DARK)
  for (const [n, k] of [[76.500, -1], [83.5, 1]] as const) {
    b.cube('dark', -50.4, -50, n - 0.2, n + 0.2, 0, 1.100, '#ef7a2c')
    for (let i = 0; i < 6; i++) b.cube('paint', -50.25, -50.15, n + k * i * 0.8, n + k * (i + 1) * 0.8, 0.95, 1.05, i % 2 ? '#d43b2f' : WHITE, '')
  }
  // substation block beside the entrance
  b.evi = 0
  b.cube('paint', -72, -60.5, 93, 102, 0, 5.2, WHITE, 'o', 'gravel')
  b.cube('paint', -72.500, -60, 92.5, 102.5, 5.2, 5.6, SOFT, '')
}

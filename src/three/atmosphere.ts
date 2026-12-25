import { Color, Vector3 } from 'three'
import type { TimeOfDay } from '../store'

export interface Atmo {
  sun: Vector3; sunColor: Color; sunPower: number; zenith: Color; horizon: Color; haze: Color; ground: Color; hemi: number; env: number
  cloud: number; night: number; exposure: number; fog: number; deep: Color; shallow: Color
}

/** Azimuth clockwise from north. The site faces east, so sunrise is over the sea. */
function dir(azimuth: number, elevation: number) {
  const a = (azimuth * Math.PI) / 180
  const e = (elevation * Math.PI) / 180
  return new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))
}
const C = (h: string) => new Color(h)

export const PRESETS: Record<TimeOfDay, Atmo> = {
  sunrise: {
    sun: dir(97, 8.500), sunColor: C('#ffb06a'), sunPower: 4.6, zenith: C('#2458a6'), horizon: C('#ffbf87'), haze: C('#ffd2a4'), ground: C('#86705c'), hemi: 0.8, env: 0.78,
    cloud: 0.62, night: 0.14, exposure: 1.06, fog: 0.00022, deep: C('#0b4766'), shallow: C('#4fa39c'),
  },
  day: {
    sun: dir(128, 47), sunColor: C('#fff1da'), sunPower: 4.1, zenith: C('#1257b8'), horizon: C('#84c0ee'), haze: C('#bcdcf0'), ground: C('#a39a80'), hemi: 0.72, env: 0.7,
    cloud: 0.5, night: 0, exposure: 1.02, fog: 0.00012, deep: C('#06568c'), shallow: C('#5fc0b2'),
  },
  golden: {
    sun: dir(248, 17), sunColor: C('#ffbf7c'), sunPower: 4.6, zenith: C('#2a66b8'), horizon: C('#f3cfa4'), haze: C('#f6d9b4'), ground: C('#9a8064'), hemi: 0.95, env: 0.92,
    cloud: 0.55, night: 0.1, exposure: 1.12, fog: 0.0002, deep: C('#0d4f74'), shallow: C('#5aa9a2'),
  },
  night: {
    sun: dir(112, 38), sunColor: C('#8fb4ff'), sunPower: 0.75, zenith: C('#071536'), horizon: C('#28568f'), haze: C('#1d4168'), ground: C('#1d2a38'), hemi: 1.25, env: 1.5,
    cloud: 0.35, night: 1, exposure: 1.3, fog: 0.00026, deep: C('#03182b'), shallow: C('#0d3f52'),
  },
}

const clone = (a: Atmo): Atmo => ({
  ...a, sun: a.sun.clone(), sunColor: a.sunColor.clone(), zenith: a.zenith.clone(), horizon: a.horizon.clone(), haze: a.haze.clone(), ground: a.ground.clone(), deep: a.deep.clone(), shallow: a.shallow.clone(),
})

/** Live, interpolated atmosphere. Shaders reference these objects directly. */
export const atmo = clone(PRESETS.day)
export const nightU = { value: 0 }
export const sunPowerU = { value: PRESETS.day.sunPower }

export function blend(from: Atmo, to: Atmo, t: number) {
  atmo.sun.copy(from.sun).lerp(to.sun, t).normalize()
  for (const k of ['sunColor', 'zenith', 'horizon', 'haze', 'ground', 'deep', 'shallow'] as const) atmo[k].copy(from[k]).lerp(to[k], t)
  for (const k of ['sunPower', 'hemi', 'env', 'cloud', 'night', 'exposure', 'fog'] as const) atmo[k] = from[k] + (to[k] - from[k]) * t
  nightU.value = atmo.night
  sunPowerU.value = atmo.sunPower
}
export const snapshot = () => clone(atmo)

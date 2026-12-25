import { create } from 'zustand'

export type Quality = 'low' | 'medium' | 'high'
export type TimeOfDay = 'sunrise' | 'day' | 'golden' | 'night'
export type Mode = 'story' | 'inline' | 'full'

export interface TwinState {
  webgl: boolean
  ready: boolean
  progress: number
  reducedMotion: boolean
  quality: Quality
  autoQuality: boolean
  time: TimeOfDay
  mode: Mode
  section: string
  view: string
  /** Bumped on every camera request so repeating the same view still flies there. */
  viewTick: number
  panel: string | null
  evidence: boolean
  autoOrbit: boolean
  tour: { active: boolean; index: number; playing: boolean }
  /** True while an opaque section covers the canvas, so rendering can pause. */
  covered: boolean
  /** Screen-space framing of the scene beside page content: [x, y] on wide screens, y on portrait. */
  frame: [number, number, number]
  accuracyOpen: boolean
  set: (p: Partial<TwinState>) => void
  fly: (view: string) => void
}

export const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function detectWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

function initialQuality(): Quality {
  const forced = new URLSearchParams(location.search).get('quality')
  if (forced === 'low' || forced === 'medium' || forced === 'high') return forced
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency ?? 4
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  if (coarse || window.innerWidth < 768) return cores >= 8 && mem >= 6 ? 'medium' : 'low'
  return cores >= 8 && mem >= 8 ? 'high' : 'medium'
}

const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search)

export const useTwin = create<TwinState>((set) => ({
  webgl: params.get('fallback') === '1' ? false : detectWebGL(),
  ready: false,
  progress: 0,
  reducedMotion: REDUCED,
  quality: initialQuality(),
  autoQuality: !params.get('quality'),
  time: 'day',
  mode: 'story',
  section: 'top',
  view: 'hero',
  viewTick: 0,
  panel: null,
  evidence: false,
  autoOrbit: false,
  tour: { active: false, index: 0, playing: false },
  covered: false,
  frame: [0, 0, 0],
  accuracyOpen: false,
  set: (p) => set(p),
  fly: (view) => set((s) => ({ view, viewTick: s.viewTick + 1, autoOrbit: false })),
}))

export const twin = () => useTwin.getState()

/** Per-frame camera telemetry read by the HUD without re-rendering React. */
export const telemetry = { heading: 0, altitude: 0, distance: 0, fps: 0 }

/** Imperative camera commands for buttons (zoom, nudge). */
export const cameraBus = new EventTarget()
export const zoomBy = (k: number) => cameraBus.dispatchEvent(new CustomEvent('zoom', { detail: k }))
export const orbitBy = (rad: number) => cameraBus.dispatchEvent(new CustomEvent('orbit', { detail: rad }))

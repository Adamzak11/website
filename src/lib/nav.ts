import { twin } from '../store'
import { TOUR } from '../data/content'

export const SECTIONS = [
  { id: 'explore', label: 'Explore' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'stay', label: 'Stay' },
  { id: 'beach', label: 'Beach' },
  { id: 'location', label: 'Location' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
] as const

export function goTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: twin().reducedMotion ? 'auto' : 'smooth', block: 'start' })
}

let opener: HTMLElement | null = null
/** Opens the full-window explorer, optionally at a viewpoint or hotspot. */
export function openExplorer(view = 'aerialSea', panel: string | null = null) {
  if (twin().mode !== 'full') opener = document.activeElement as HTMLElement | null
  twin().set({ mode: 'full', panel, covered: false })
  twin().fly(view)
}

export function closeExplorer() {
  twin().set({ mode: 'story', panel: null, autoOrbit: false, tour: { active: false, index: 0, playing: false } })
  window.dispatchEvent(new Event('twin:resync'))
  requestAnimationFrame(() => opener?.focus?.({ preventScroll: true }))
}

export function tourTo(index: number, playing = twin().tour.playing) {
  const i = Math.max(0, Math.min(TOUR.length - 1, index))
  twin().set({ mode: 'full', panel: null, covered: false, autoOrbit: false, tour: { active: true, index: i, playing } })
  twin().fly(TOUR[i].view)
}
export function startTour() {
  if (twin().mode !== 'full') opener = document.activeElement as HTMLElement | null
  tourTo(0, !twin().reducedMotion)
}
export const endTour = () => twin().set({ tour: { active: false, index: 0, playing: false } })

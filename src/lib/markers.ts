import { HOTSPOT_BY_ID } from '../data/hotspots'
import { twin } from '../store'

/** DOM markers register here; the 3D scene writes their positions each frame. */
export const markerEls = new Map<string, HTMLElement>()

export function openHotspot(id: string, fly = true) {
  const h = HOTSPOT_BY_ID[id]
  if (!h) return
  twin().set({ panel: id })
  if (fly) twin().fly(h.view)
}

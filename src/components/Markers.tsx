import { HOTSPOTS } from '../data/hotspots'
import { twin, useTwin, zoomBy } from '../store'
import { markerEls, markerLayer, openHotspot } from '../lib/markers'

/** Buttons that follow points in the 3D scene. Positions are written by HotspotProjector. */
export function Markers() {
  const panel = useTwin((s) => s.panel)
  const tour = useTwin((s) => s.tour.active)
  if (tour) return null
  return (
    <div ref={(el) => { markerLayer.el = el; return () => { if (markerLayer.el === el) markerLayer.el = null } }} className="absolute inset-0 isolate overflow-hidden" role="group" aria-label="Places in the model" onWheel={(e) => { if (twin().mode === 'full') zoomBy(e.deltaY > 0 ? 1.12 : 0.89) }}>
      {HOTSPOTS.map((h) => (
        <div key={h.id} className="marker" data-state="off" data-active={panel === h.id} ref={(el) => { if (el) markerEls.set(h.id, el); else markerEls.delete(h.id) }}>
          <button type="button" className="pointer-events-auto rounded-full" aria-label={`${h.title}: show details`} onClick={() => openHotspot(h.id)}><span className="dot" /></button>
          <span className="tag" aria-hidden>{h.title}</span>
        </div>
      ))}
    </div>
  )
}

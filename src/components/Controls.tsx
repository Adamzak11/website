import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Compass, Layers, Minus, MoonStar, Orbit, Plus, Redo2, RotateCcw, Settings2, Sun, Sunrise, Sunset, Undo2 } from 'lucide-react'
import { EXPLORER_VIEWS, VIEWS } from '../data/views'
import { orbitBy, telemetry, useTwin, zoomBy, type Quality, type TimeOfDay } from '../store'

export const TIMES: { id: TimeOfDay; label: string; Icon: typeof Sun }[] = [
  { id: 'sunrise', label: 'Sunrise', Icon: Sunrise },
  { id: 'day', label: 'Day', Icon: Sun },
  { id: 'golden', label: 'Late sun', Icon: Sunset },
  { id: 'night', label: 'Night', Icon: MoonStar },
]

export function TimeSwitch({ labels = false }: { labels?: boolean }) {
  const time = useTwin((s) => s.time)
  const set = useTwin((s) => s.set)
  return (
    <div role="group" aria-label="Time of day" className="glass pointer-events-auto flex rounded-2xl p-1">
      {TIMES.map(({ id, label, Icon }) => (
        <button key={id} type="button" aria-pressed={time === id} aria-label={label} title={label} onClick={() => set({ time: id })} className={`tool ${labels ? 'w-auto! grid-flow-col gap-2 px-3 text-sm font-semibold sm:px-4' : ''}`}>
          <Icon size={19} aria-hidden />{labels && <span className="hidden sm:inline">{label}</span>}
        </button>
      ))}
    </div>
  )
}

export function ViewRail({ className = '' }: { className?: string }) {
  const view = useTwin((s) => s.view)
  const fly = useTwin((s) => s.fly)
  return (
    <div role="group" aria-label="Viewpoints" className={`rail pointer-events-auto ${className}`}>
      {EXPLORER_VIEWS.map((id) => (
        <button key={id} type="button" className="chip shrink-0" aria-pressed={view === id} title={VIEWS[id].note} onClick={() => fly(id)}>{VIEWS[id].label}</button>
      ))}
    </div>
  )
}

const Tool = ({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" className="tool" aria-label={label} title={label} aria-pressed={pressed} onClick={onClick}>{children}</button>
)

/** Camera tools. Every control has a pointer and a keyboard equivalent. */
export function CameraTools({ resetView = 'aerialSea', full = false }: { resetView?: string; full?: boolean }) {
  const { autoOrbit, evidence, set, fly } = useTwin()
  const webgl = useTwin((s) => s.webgl)
  if (!webgl) return null
  return (
    <div role="toolbar" aria-label="Camera" aria-orientation="vertical" className="glass pointer-events-auto flex flex-col rounded-2xl p-1">
      <Tool label="Zoom in" onClick={() => zoomBy(0.72)}><Plus size={20} /></Tool>
      <Tool label="Zoom out" onClick={() => zoomBy(1.38)}><Minus size={20} /></Tool>
      {full && <Tool label="Turn left" onClick={() => orbitBy(0.5)}><Undo2 size={19} /></Tool>}
      {full && <Tool label="Turn right" onClick={() => orbitBy(-0.5)}><Redo2 size={19} /></Tool>}
      <span className="mx-2 my-1 h-px bg-white/15" aria-hidden />
      <Tool label="Orbit automatically" pressed={autoOrbit} onClick={() => set({ autoOrbit: !autoOrbit })}><Orbit size={20} /></Tool>
      <Tool label="Show evidence colours" pressed={evidence} onClick={() => set({ evidence: !evidence })}><Layers size={20} /></Tool>
      <Tool label="Reset the camera" onClick={() => { set({ panel: null, autoOrbit: false }); fly(resetView) }}><RotateCcw size={19} /></Tool>
    </div>
  )
}

const LEGEND: [string, string][] = [['#2ee6d0', 'Verified'], ['#ffc24a', 'Derived'], ['#ff6d93', 'Approximate']]
export function EvidenceLegend() {
  const evidence = useTwin((s) => s.evidence)
  const set = useTwin((s) => s.set)
  if (!evidence) return null
  return (
    <div className="glass rise pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl px-4 py-2.5 text-sm font-semibold">
      {LEGEND.map(([c, l]) => <span key={l} className="flex items-center gap-2"><span className="size-3 rounded-[3px]" style={{ background: c }} aria-hidden />{l}</span>)}
      <button type="button" className="link min-h-8 font-semibold" onClick={() => set({ accuracyOpen: true })}>What this means</button>
    </div>
  )
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
/** Compass and altitude, updated outside React so the canvas stays smooth. */
export function CompassReadout() {
  const needle = useRef<HTMLSpanElement>(null), text = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let raf = 0, last = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (t - last < 90) return
      last = t
      const h = (telemetry.heading + 360) % 360
      if (needle.current) needle.current.style.transform = `rotate(${-h - 45}deg)`
      if (text.current) text.current.textContent = `${POINTS[Math.round(h / 45) % 8]} ${Math.round(h).toString().padStart(3, '0')}°, ${Math.max(0, Math.round(telemetry.altitude))} m up`
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="glass flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-semibold tabular-nums" aria-hidden>
      <span ref={needle} className="text-lagoon"><Compass size={20} /></span><span ref={text} className="min-w-30">N 000°</span>
    </div>
  )
}

const QUALITY: [Quality, string, string][] = [['low', 'Light', 'Phones and older laptops'], ['medium', 'Balanced', 'Glow and pool reflections'], ['high', 'Detailed', 'Adds contact shading and 4K shadows']]
export function SettingsMenu({ up = false }: { up?: boolean }) {
  const { quality, reducedMotion, set } = useTwin()
  const webgl = useTwin((s) => s.webgl)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) } }
    window.addEventListener('pointerdown', away); window.addEventListener('keydown', esc, true)
    return () => { window.removeEventListener('pointerdown', away); window.removeEventListener('keydown', esc, true) }
  }, [open])
  if (!webgl) return null
  return (
    <div ref={ref} className="pointer-events-auto relative">
      <div className="glass rounded-2xl p-1"><button type="button" className="tool" aria-label="Display settings" title="Display settings" aria-expanded={open} onClick={() => setOpen(!open)}><Settings2 size={20} /></button></div>
      {open && (
        <div className={`glass rise absolute right-0 z-10 w-72 rounded-2xl bg-abyss/95! p-4 ${up ? 'bottom-full mb-2' : 'top-full mt-2'}`}>
          <fieldset>
            <legend className="mb-2 font-display font-semibold">3D quality</legend>
            {QUALITY.map(([id, label, note]) => (
              <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-white/8">
                <input type="radio" name="quality" className="size-4 accent-lagoon" checked={quality === id} onChange={() => set({ quality: id, autoQuality: false })} />
                <span><span className="block text-[0.95rem] font-semibold leading-tight">{label}</span><span className="text-sm text-mist">{note}</span></span>
              </label>
            ))}
          </fieldset>
          <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 border-t border-white/12 px-2 pt-3">
            <input type="checkbox" className="size-4 accent-lagoon" checked={reducedMotion} onChange={(e) => set({ reducedMotion: e.target.checked, autoOrbit: false })} />
            <span className="text-[0.95rem] font-semibold">Reduce motion</span>
          </label>
        </div>
      )}
    </div>
  )
}

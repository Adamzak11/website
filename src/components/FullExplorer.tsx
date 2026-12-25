import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Hand, MapPinned, Pause, Play, X } from 'lucide-react'
import { HOTSPOTS } from '../data/hotspots'
import { TOUR } from '../data/content'
import { VIEWS } from '../data/views'
import { openHotspot } from '../lib/markers'
import { closeExplorer, endTour, startTour, tourTo } from '../lib/nav'
import { cameraBus, orbitBy, twin, useTwin, zoomBy } from '../store'
import { CameraTools, CompassReadout, EvidenceLegend, SettingsMenu, TimeSwitch, ViewRail } from './Controls'
import { DetailPanel } from './DetailPanel'
import { Markers } from './Markers'

const STOP_MS = 9000

function TourCard() {
  const { index, playing } = useTwin((s) => s.tour)
  const stop = TOUR[index]
  const bar = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!playing) return
    const a = bar.current?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: STOP_MS, fill: 'forwards' })
    const id = window.setTimeout(() => {
      if (index < TOUR.length - 1) tourTo(index + 1, true)
      else twin().set({ tour: { active: true, index, playing: false } })
    }, STOP_MS)
    return () => { window.clearTimeout(id); a?.cancel() }
  }, [index, playing])
  const last = index === TOUR.length - 1
  return (
    <div className="glass rise pointer-events-auto w-full max-w-xl overflow-hidden rounded-3xl">
      <div className="h-1 bg-white/12"><span ref={bar} className="block h-full origin-left scale-x-0 bg-lagoon" /></div>
      <div className="p-5" aria-live="polite">
        <p className="text-sm font-semibold text-mist">Stop {index + 1} of {TOUR.length}</p>
        <h2 className="mt-1 text-2xl">{stop.title}</h2>
        <p className="mt-2 text-foam/90">{stop.text}</p>
      </div>
      <div className="flex items-center gap-1 border-t border-white/12 px-3 py-2">
        <button type="button" className="tool" aria-label="Previous stop" disabled={index === 0} style={{ opacity: index === 0 ? 0.35 : 1 }} onClick={() => tourTo(index - 1)}><ChevronLeft size={22} /></button>
        <button type="button" className="tool" aria-label={playing ? 'Pause the tour' : 'Play the tour'} onClick={() => (last && !playing ? tourTo(0, true) : twin().set({ tour: { active: true, index, playing: !playing } }))}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button type="button" className="tool" aria-label="Next stop" disabled={last} style={{ opacity: last ? 0.35 : 1 }} onClick={() => tourTo(index + 1)}><ChevronRight size={22} /></button>
        <button type="button" className="chip ml-auto" onClick={endTour}>{last ? 'Explore freely' : 'End tour'}</button>
      </div>
    </div>
  )
}

/** Full-window interactive twin. */
export function FullExplorer() {
  const panel = useTwin((s) => s.panel)
  const tour = useTwin((s) => s.tour.active)
  const view = useTwin((s) => s.view)
  const webgl = useTwin((s) => s.webgl)
  const [places, setPlaces] = useState(false)
  const [hint, setHint] = useState(true)
  const close = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.body.classList.add('locked')
    close.current?.focus({ preventScroll: true })
    const hide = window.setTimeout(() => setHint(false), 6500)
    const canvas = document.querySelector('.twin-canvas')
    const used = () => setHint(false)
    canvas?.addEventListener('pointerdown', used)
    cameraBus.addEventListener('zoom', used)
    return () => { document.body.classList.remove('locked'); window.clearTimeout(hide); canvas?.removeEventListener('pointerdown', used); cameraBus.removeEventListener('zoom', used) }
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, dialog[open]')) return
      const s = twin()
      if (e.key === 'Escape') { if (s.accuracyOpen) return; if (places) setPlaces(false); else if (s.panel) s.set({ panel: null }); else closeExplorer() }
      else if (e.key === 'ArrowLeft') { if (s.tour.active) tourTo(s.tour.index - 1); else orbitBy(0.3) }
      else if (e.key === 'ArrowRight') { if (s.tour.active) tourTo(s.tour.index + 1); else orbitBy(-0.3) }
      else if (e.key === '+' || e.key === '=') zoomBy(0.8)
      else if (e.key === '-') zoomBy(1.25)
      else if (e.key.toLowerCase() === 'r') s.fly('aerialSea')
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [places])

  return (
    <div role="dialog" aria-modal="true" aria-label="3D explorer" className="fade pointer-events-none fixed inset-0 z-40">
      {webgl && <Markers />}
      <div className="absolute inset-x-0 top-0 flex items-start gap-2 p-3 sm:p-5">
        <div className="mr-auto flex flex-wrap items-center gap-2">
          <button ref={close} type="button" aria-label="Close 3D view" className="glass btn pointer-events-auto rounded-2xl! px-4! hover:border-lagoon/60" onClick={closeExplorer}><X size={19} aria-hidden /><span>Close<span className="hidden sm:inline"> 3D view</span></span></button>
          <span className="hidden lg:block"><CompassReadout /></span>
        </div>
        {!tour && <TimeSwitch />}
        <SettingsMenu />
      </div>

      {!tour && <div className="absolute right-3 top-[46%] -translate-y-1/2 sm:right-5 sm:top-1/2"><CameraTools full /></div>}

      {hint && !tour && !panel && !places && webgl && (
        <p className="dock-m on-scene fade absolute inset-x-0 bottom-36 mx-auto flex w-fit max-w-[92vw] items-center gap-2 rounded-full bg-abyss/70 px-5 py-2.5 text-[0.95rem] font-semibold"><Hand size={18} aria-hidden /><span className="sm:hidden">Drag to look, pinch to zoom</span><span className="hidden sm:inline">Drag to look around, scroll to zoom</span></p>
      )}

      <DetailPanel className="dock-m absolute bottom-24 left-3 right-16 max-h-[46dvh] sm:bottom-auto sm:left-5 sm:right-auto sm:top-24 sm:max-h-[calc(100dvh-13rem)] sm:w-92" />

      {tour ? (
        <div className="dock-m absolute inset-x-3 bottom-3 flex justify-center sm:inset-x-5 sm:bottom-6"><TourCard /></div>
      ) : (
        <div className="dock absolute inset-x-0 bottom-0 bg-linear-to-t from-abyss/80 to-transparent px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-14 sm:px-5 sm:pb-5">
          <div className="mb-3 flex justify-start"><EvidenceLegend /></div>
          {places && (
            <div className="glass rise pointer-events-auto mb-3 max-h-[42dvh] w-full max-w-md overflow-y-auto rounded-3xl p-2">
              <ul>
                {HOTSPOTS.map((h) => (
                  <li key={h.id}><button type="button" className="flex min-h-11 w-full items-center justify-between gap-4 rounded-2xl px-4 py-2 text-left hover:bg-white/10" onClick={() => { setPlaces(false); openHotspot(h.id) }}><span className="font-semibold">{h.title}</span><span className="text-sm text-mist">{h.kicker}</span></button></li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button type="button" className="chip pointer-events-auto shrink-0" aria-expanded={places} onClick={() => setPlaces(!places)}><MapPinned size={17} aria-hidden /><span><span className="hidden sm:inline">All </span>places</span></button>
            <button type="button" className="chip pointer-events-auto shrink-0" onClick={startTour}><Play size={16} aria-hidden /><span><span className="hidden sm:inline">Guided </span>tour</span></button>
            <span className="h-7 w-px shrink-0 bg-white/20" aria-hidden />
            <ViewRail className="min-w-0 flex-1" />
          </div>
          {!panel && <p className="on-scene mt-2 hidden text-sm text-mist sm:block">{VIEWS[view]?.label}. {VIEWS[view]?.note}.</p>}
        </div>
      )}
    </div>
  )
}

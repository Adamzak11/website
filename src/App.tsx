import { lazy, Suspense, useEffect } from 'react'
import { AccuracyDrawer } from './components/AccuracyDrawer'
import { FullExplorer } from './components/FullExplorer'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { StaticBackdrop } from './components/StaticBackdrop'
import { Architecture } from './sections/Architecture'
import { Beach } from './sections/Beach'
import { Contact } from './sections/Contact'
import { Enquire } from './sections/Enquire'
import { Explore } from './sections/Explore'
import { Facilities } from './sections/Facilities'
import { Gallery } from './sections/Gallery'
import { Hero } from './sections/Hero'
import { Location } from './sections/Location'
import { Stay } from './sections/Stay'
import { FEATURES } from './data/content'
import { twin, useTwin, type TimeOfDay } from './store'

const Scene = lazy(() => import('./three/Scene'))

/** Links scroll position to the camera: which section leads, whether the canvas is covered, how it may be used. */
function useScrollDirector() {
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('[data-view]')]
    let raf = 0
    const read = (force = false) => {
      raf = 0
      const s = twin()
      if (s.mode === 'full') return
      const vh = window.innerHeight
      const rects = sections.map((el) => el.getBoundingClientRect())
      let lead = 0
      rects.forEach((r, i) => { if (r.top < vh * 0.5) lead = i })
      // the canvas can sleep while solid sections fill the window
      let edge = 0
      rects.forEach((r, i) => { if (sections[i].hasAttribute('data-opaque') && r.top <= edge + 1 && r.bottom > edge) edge = r.bottom })
      const covered = edge >= vh - 1
      const el = sections[lead]
      const mode = el.hasAttribute('data-interactive') && rects[lead].top < vh * 0.35 && rects[lead].bottom > vh * 0.65 ? 'inline' : 'story'
      const patch: Parameters<typeof s.set>[0] = {}
      if (covered !== s.covered) patch.covered = covered
      if (mode !== s.mode) { patch.mode = mode; if (mode === 'story') { patch.panel = null; patch.autoOrbit = false } }
      if (el.id !== s.section || force) {
        patch.section = el.id
        patch.frame = (el.dataset.frame ?? '0,0,0').split(',').map(Number) as [number, number, number]
        if (el.dataset.time) patch.time = el.dataset.time as TimeOfDay
        if (el.id !== 'explore' && s.evidence) patch.evidence = false
      }
      if (Object.keys(patch).length) s.set(patch)
      if (patch.section) {
        let view = el.dataset.view!
        if (el.hasAttribute('data-steps')) {
          const step = [...el.querySelectorAll<HTMLElement>('[data-step]')].findIndex((x) => { const r = x.getBoundingClientRect(); return r.top < vh * 0.52 && r.bottom > vh * 0.48 })
          if (step >= 0) view = FEATURES[step].view
        }
        s.fly(view)
      }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(() => read()) }
    const resync = () => read(true)
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    window.addEventListener('twin:resync', resync)
    read(true)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); window.removeEventListener('twin:resync', resync) }
  }, [])
}

export default function App() {
  const webgl = useTwin((s) => s.webgl)
  const full = useTwin((s) => s.mode === 'full')
  useScrollDirector()
  useEffect(() => { if (webgl && !twin().ready) twin().set({ progress: 0.12 }) }, [webgl])
  return (
    <>
      <div className="fixed inset-0 h-lvh bg-abyss">
        {webgl ? <Suspense><Scene /></Suspense> : <StaticBackdrop />}
      </div>
      <div inert={full} className={`transition-opacity duration-500 ${full ? 'pointer-events-none opacity-0' : ''}`}>
        <a href="#explore" className="btn btn-solid fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">Skip to the 3D explorer</a>
        <Nav />
        <main className="pointer-events-none relative z-10 [&>section:not([data-interactive])]:pointer-events-auto">
          <Hero />
          <Explore />
          <Architecture />
          <Facilities />
          <Stay />
          <Beach />
          <Location />
          <Enquire />
          <Gallery />
        </main>
        <div className="relative z-10"><Contact /></div>
      </div>
      {full && <FullExplorer />}
      <AccuracyDrawer />
      <Loader />
    </>
  )
}

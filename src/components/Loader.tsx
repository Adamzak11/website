import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useTwin } from '../store'

const STEPS: [number, string][] = [[0, 'Loading the site survey'], [0.26, 'Raising both blocks'], [0.4, 'Laying decks and pools'], [0.52, 'Placing the neighbours'], [0.64, 'Planting the palm garden'], [0.78, 'Filling the sea'], [0.92, 'Switching on the sun']]

/** The site plan draws itself while the scene is built. */
export function Loader() {
  const progress = useTwin((s) => s.progress)
  const ready = useTwin((s) => s.ready)
  const webgl = useTwin((s) => s.webgl)
  const reduced = useTwin((s) => s.reducedMotion)
  const [gone, setGone] = useState(!webgl)
  const [shown, setShown] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const o = { v: shown }
    const t = gsap.to(o, { v: ready ? 1 : progress, duration: ready ? 0.35 : 0.8, ease: 'power2.out', onUpdate: () => setShown(o.v) })
    return () => { t.kill() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, ready])
  useEffect(() => {
    if (!ready || gone) return
    const t = gsap.to(root.current, { autoAlpha: 0, duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.45, ease: 'power2.inOut', onComplete: () => setGone(true) })
    return () => { t.kill() }
  }, [ready, gone, reduced])
  if (gone) return null

  const label = STEPS.filter(([p]) => p <= shown + 0.001).pop()![1]
  const draw = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - Math.min(1, shown * 1.05) }
  return (
    <div ref={root} role="progressbar" aria-label="Loading the 3D model" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shown * 100)} className="fixed inset-0 z-50 grid place-items-center bg-[radial-gradient(90%_70%_at_50%_40%,#0b3a5c,#03111f_75%)] px-6">
      <div className="w-full max-w-md text-center">
        <svg viewBox="0 0 220 170" className="mx-auto w-full max-w-80" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
          <g stroke="#fff" strokeWidth="1.8">
            <path {...draw} d="M36 20h104v30H70v32H36z" />
            <path {...draw} d="M36 150h104v-30H70V88H36z" />
          </g>
          <g stroke="#2ee6d0" strokeWidth="1.5">
            <path {...draw} d="M86 60h56v12H86zM86 98h54c6-8 2-16 6-22H98c-6 6-14 14-12 22z" />
            <path {...draw} d="M186 8c-8 26 7 50 0 76s6 52-2 78" opacity=".9" />
            <path {...draw} d="M200 8c-8 26 7 50 0 76s6 52-2 78" opacity=".45" />
          </g>
          <path {...draw} d="M12 14v142M20 14v142" stroke="#f28d4c" strokeWidth="1.3" opacity=".8" />
        </svg>
        <p className="mt-6 font-display text-2xl font-semibold tracking-tight">TimurBay Seafront Residence</p>
        <div className="mx-auto mt-5 h-0.5 w-full max-w-80 overflow-hidden rounded-full bg-white/15"><div className="h-full origin-left bg-lagoon" style={{ transform: `scaleX(${shown})` }} /></div>
        <p className="mt-3 text-mist" aria-live="polite">{label}</p>
      </div>
    </div>
  )
}

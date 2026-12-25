import Scene from './three/Scene'
import { useEffect } from 'react'
import { twin, useTwin, type TimeOfDay } from './store'

/** Chrome-free canvas used by scripts/render-stills.mjs: /?shot=<view>&time=<preset>&quality=high */
export default function ShotMode({ view }: { view: string }) {
  const ready = useTwin((s) => s.ready)
  useEffect(() => {
    const p = new URLSearchParams(location.search)
    twin().set({ reducedMotion: true, time: (p.get('time') as TimeOfDay) ?? 'day', evidence: p.has('evidence') })
    twin().fly(view)
    Object.assign(window, { twinShot: (v: string, time?: TimeOfDay, evidence = false) => { twin().set({ time: time ?? 'day', evidence }); twin().fly(v) } })
  }, [view])
  return <div className="fixed inset-0" data-ready={ready ? '1' : '0'} id="shot"><Scene /></div>
}

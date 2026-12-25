import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { HOTSPOT_BY_ID } from '../data/hotspots'
import { useTwin } from '../store'
import { GradeBadge, Photo } from './ui'

/** Contextual glass panel for the selected marker. */
export function DetailPanel({ className = '' }: { className?: string }) {
  const panel = useTwin((s) => s.panel)
  const set = useTwin((s) => s.set)
  const h = panel ? HOTSPOT_BY_ID[panel] : null
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { if (h) ref.current?.scrollTo(0, 0) }, [h])
  if (!h) return null
  return (
    <aside ref={ref} key={h.id} aria-live="polite" aria-label={h.title} className={`glass rise pointer-events-auto overflow-y-auto rounded-3xl ${className}`}>
      {h.photo && <Photo src={h.photo} alt={`${h.title} at TimurBay`} fallback={h.view} eager credit className="hidden aspect-[16/9] w-full rounded-t-3xl sm:block" />}
      <div className="p-5">
        <div className="flex items-start gap-3">
          <h3 className="mr-auto text-xl">{h.title}</h3>
          <button type="button" className="tool -mr-2 -mt-2 shrink-0" aria-label={`Close ${h.title}`} onClick={() => set({ panel: null })}><X size={20} /></button>
        </div>
        <p className="mt-1 text-[0.95rem] text-foam/90">{h.body}</p>
        <dl className="mt-4 divide-y divide-white/10 border-y border-white/10 text-[0.93rem]">
          {h.facts.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2"><dt className="text-mist">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
        </dl>
        <div className="mt-4"><GradeBadge grade={h.grade} /><p className="mt-1 text-sm text-mist">{h.basis}</p></div>
      </div>
    </aside>
  )
}

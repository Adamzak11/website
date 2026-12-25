import { useState } from 'react'
import { Box, ChevronRight } from 'lucide-react'
import { GradeBadge, Photo, Reveal } from '../components/ui'
import { FACILITIES, type FacilityGroup } from '../data/content'
import { HOTSPOT_BY_ID } from '../data/hotspots'
import { openExplorer } from '../lib/nav'
import { useTwin } from '../store'

const GROUPS: (FacilityGroup | 'All')[] = ['All', 'Water', 'Active', 'Family', 'Services']

export function Facilities() {
  const fly = useTwin((s) => s.fly)
  const [group, setGroup] = useState<FacilityGroup | 'All'>('All')
  const [id, setId] = useState('lap')
  const list = FACILITIES.filter((f) => group === 'All' || f.group === group)
  const f = FACILITIES.find((x) => x.id === id)!
  const select = (next: string) => {
    setId(next)
    const v = FACILITIES.find((x) => x.id === next)!.view
    if (v) fly(v)
  }
  const pickGroup = (g: typeof group) => {
    setGroup(g)
    const first = FACILITIES.find((x) => g === 'All' || x.group === g)!
    if (g !== 'All' && f.group !== g) select(first.id)
  }
  return (
    <section id="facilities" data-view="lapPool" data-time="day" data-frame="0.24,0,-0.24" className="relative min-h-svh">
      <div aria-hidden className="absolute inset-0 bg-linear-to-r from-abyss/90 via-abyss/50 to-transparent max-lg:from-abyss/75 max-lg:via-abyss/55 max-lg:to-abyss/35" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-8 sm:py-28">
        <Reveal className="on-scene max-w-xl">
          <h2 className="title-lg">Pools, courts and gardens</h2>
          <p className="mt-3 text-lg text-foam">Choose a place and the camera goes there. Indoor rooms are listed too, but they are not in the model.</p>
        </Reveal>
        <div role="group" aria-label="Filter facilities" className="rail -mx-4 mt-6 px-4 sm:mx-0 sm:px-0">
          {GROUPS.map((g) => <button key={g} type="button" className="chip shrink-0" aria-pressed={group === g} onClick={() => pickGroup(g)}>{g}</button>)}
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[22rem_24rem]">
          <ul className="glass h-fit max-h-[27rem] overflow-y-auto rounded-3xl p-2 max-lg:max-h-72">
            {list.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={id === x.id} onClick={() => select(x.id)} className="group flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left font-semibold transition-colors hover:bg-white/8 aria-pressed:bg-lagoon/18">
                  <span aria-hidden className={`size-2.5 shrink-0 rounded-[3px] ${x.view ? 'bg-lagoon' : 'border border-mist'}`} />
                  <span className="flex-1">{x.name}</span>
                  <ChevronRight size={18} aria-hidden className="text-lagoon opacity-0 transition-opacity group-aria-pressed:opacity-100" />
                </button>
              </li>
            ))}
          </ul>
          <article key={f.id} className="glass rise h-fit overflow-hidden rounded-3xl" aria-live="polite">
            {f.photo && <Photo src={f.photo} alt={f.name} fallback={f.view ?? 'courtyard'} credit className="aspect-[16/9] w-full" />}
            <div className="p-6">
              <h3 className="title-md">{f.name}</h3>
              <p className="mt-2 text-foam/95">{f.text}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <GradeBadge grade={f.status} />
                {f.view && <button type="button" className="chip" onClick={() => openExplorer(f.view, f.hotspot && HOTSPOT_BY_ID[f.hotspot] ? f.hotspot : null)}><Box size={16} aria-hidden />Open in 3D</button>}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

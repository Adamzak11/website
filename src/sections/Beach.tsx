import { Box } from 'lucide-react'
import { TimeSwitch } from '../components/Controls'
import { Reveal } from '../components/ui'
import { COAST_VIEWS } from '../data/content'
import { openExplorer } from '../lib/nav'
import { useTwin } from '../store'

export function Beach() {
  const view = useTwin((s) => s.view)
  const fly = useTwin((s) => s.fly)
  const current = COAST_VIEWS.find((v) => v.view === view) ?? COAST_VIEWS[0]
  return (
    <section id="beach" data-view="coast" data-time="sunrise" data-frame="0.04,0.08,0.06" className="relative flex min-h-[118svh] flex-col justify-between">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[52%] bg-linear-to-b from-abyss via-abyss/60 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-abyss/90 to-transparent" />
      <div className="relative mx-auto w-full max-w-7xl px-4 pt-28 sm:px-8 sm:pt-36">
        <Reveal className="on-scene max-w-2xl">
          <h2 className="title-lg">The sea is the front garden</h2>
          <p className="mt-4 text-lg text-foam">Balok Beach runs along the eastern edge of the site. Change the hour to watch the light move from sunrise over the water to lamps in the courtyard.</p>
        </Reveal>
        <div className="mt-6 w-fit"><TimeSwitch labels /></div>
      </div>
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-20 sm:px-8 sm:pb-24">
        <div className="glass max-w-xl rounded-3xl p-6">
          <h3 className="title-md">{current.title}</h3>
          <p className="mt-2 text-foam/95">{current.text}</p>
          <button type="button" className="chip mt-4" onClick={() => openExplorer(current.view)}><Box size={16} aria-hidden />Look around from here</button>
        </div>
        <div role="group" aria-label="Surroundings" className="rail -mx-4 mt-4 px-4 sm:mx-0 sm:px-0">
          {COAST_VIEWS.map((v) => <button key={v.view} type="button" className="chip shrink-0" aria-pressed={current.view === v.view} onClick={() => fly(v.view)}>{v.title}</button>)}
        </div>
      </div>
    </section>
  )
}

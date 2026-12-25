import { ArrowDown, Box, Play } from 'lucide-react'
import { goTo, openExplorer, startTour } from '../lib/nav'
import { useTwin } from '../store'

const FACTS: [string, string][] = [['15', 'storeys'], ['2', 'blocks'], ['141 m', 'frontage'], ['3.9007° N', '103.3650° E']]

export function Hero() {
  const ready = useTwin((s) => s.ready)
  const webgl = useTwin((s) => s.webgl)
  const show = ready || !webgl
  return (
    <section id="top" data-view="hero" data-time="day" data-frame="0.13,-0.03,-0.29" className="relative flex min-h-svh flex-col justify-end">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(95%_100%_at_0%_100%,rgb(3_17_31/.94),rgb(3_17_31/.6)_42%,transparent_72%)] max-sm:bg-[linear-gradient(to_top,rgb(3_17_31/.98)_44%,rgb(3_17_31/.62)_60%,transparent_76%)]" />
      <div className={`dock relative mx-auto w-full max-w-7xl px-5 pb-6 pt-28 sm:px-8 sm:pb-10 ${show ? 'rise' : 'opacity-0'}`} style={{ animationDuration: '1.1s', animationDelay: '0.35s' }}>
        <h1 className="on-scene title-xl max-w-4xl">TimurBay, rebuilt to scale</h1>
        <p className="on-scene mt-4 max-w-lg text-foam sm:mt-5 sm:text-xl">Walk the courtyard, circle both blocks and stand on Balok Beach. This 3D model was traced from drone photographs, the architects’ record and map data.</p>
        <div className="mt-6 flex flex-wrap gap-2 sm:mt-7 sm:gap-3">
          <button type="button" className="btn btn-solid" onClick={() => openExplorer()}><Box size={19} aria-hidden />{webgl ? <span>Enter <span className="hidden sm:inline">the </span>3D model</span> : 'Browse the viewpoints'}</button>
          <button type="button" className="btn btn-ghost" onClick={startTour}><Play size={18} aria-hidden /><span><span className="sm:hidden">Guided</span><span className="hidden sm:inline">Take the guided</span> tour</span></button>
        </div>
        <div className="mt-7 flex items-end justify-between gap-6 border-t border-white/22 pt-4 sm:mt-9 sm:pt-5">
          <dl className="on-scene flex gap-9 sm:gap-14">
            {FACTS.map(([v, l]) => <div key={l} className="flex flex-col-reverse last:max-md:hidden"><dt className="text-sm text-foam/85">{l}</dt><dd className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{v}</dd></div>)}
          </dl>
          <button type="button" className="tool btn-ghost shrink-0 rounded-full!" aria-label="Scroll to the 3D explorer" onClick={() => goTo('explore')}><ArrowDown size={20} /></button>
        </div>
      </div>
    </section>
  )
}

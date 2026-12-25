import { Maximize2, Play } from 'lucide-react'
import { CameraTools, EvidenceLegend, SettingsMenu, TimeSwitch, ViewRail } from '../components/Controls'
import { DetailPanel } from '../components/DetailPanel'
import { Markers } from '../components/Markers'
import { openExplorer, startTour } from '../lib/nav'
import { twin, useTwin } from '../store'

export function Explore() {
  const mode = useTwin((s) => s.mode)
  const webgl = useTwin((s) => s.webgl)
  const panel = useTwin((s) => s.panel)
  const evidence = useTwin((s) => s.evidence)
  return (
    <section id="explore" data-view="aerialSea" data-frame="0,0.115,0.07" data-interactive className="pointer-events-none relative h-svh min-h-[38rem] overflow-hidden">
      {webgl && mode === 'inline' && <Markers />}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[46%] bg-linear-to-b from-abyss/85 via-abyss/45 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-abyss/85 to-transparent" />

      <div className="dock relative mx-auto flex h-full max-w-7xl flex-col px-4 pb-6 pt-24 sm:px-8 sm:pt-28">
        <div className="flex items-start justify-between gap-6">
          <div className="on-scene max-w-xl">
            <h2 className="title-lg">Explore the property</h2>
            <p className="mt-3 text-foam sm:text-lg">{webgl ? 'Drag to turn the model. Pick a marker, or click a building, pool or the beach, to see what it is and how it was measured.' : 'Your browser cannot show live 3D, so these are still renders of the same model. Pick a viewpoint below.'}</p>
          </div>
          <div className="hidden items-center gap-2 md:flex"><TimeSwitch /><SettingsMenu /></div>
        </div>

        <div className="relative min-h-0 flex-1">
          {mode === 'inline' && <DetailPanel className="absolute bottom-3 left-0 right-14 max-h-full sm:right-auto sm:top-6 sm:bottom-auto sm:w-90" />}
          <div className="absolute right-0 top-1/2 -translate-y-1/2"><CameraTools /></div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <EvidenceLegend />
            <div className="ml-auto flex gap-2">
              {!panel && !evidence && <button type="button" className="btn btn-ghost pointer-events-auto hidden sm:inline-flex" onClick={startTour}><Play size={17} aria-hidden />Guided tour</button>}
              <button type="button" className="btn btn-solid pointer-events-auto" onClick={() => openExplorer(twin().view, twin().panel)}><Maximize2 size={17} aria-hidden />Full screen</button>
            </div>
          </div>
          <ViewRail />
        </div>
      </div>
    </section>
  )
}

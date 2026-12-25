import { ExternalLink, X } from 'lucide-react'
import { ACCURACY, NOT_MODELLED, SOURCES } from '../data/content'
import { openExplorer } from '../lib/nav'
import { twin, useTwin } from '../store'
import { GradeBadge, Modal } from './ui'

/** Plain-language record of what was measured and what was estimated. */
export function AccuracyDrawer() {
  const open = useTwin((s) => s.accuracyOpen)
  const webgl = useTwin((s) => s.webgl)
  const close = () => twin().set({ accuracyOpen: false })
  return (
    <Modal open={open} onClose={close} label="Accuracy report" className="mb-0 mr-0 ml-auto mt-0 h-dvh max-h-none w-full max-w-xl border-l border-white/15 bg-abyss p-0 text-white">
      <div className="fade">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/12 bg-abyss/95 px-6 py-4">
          <h2 className="text-2xl">Accuracy report</h2>
          <button type="button" className="tool" aria-label="Close accuracy report" onClick={close}><X size={22} /></button>
        </div>
        <div className="space-y-8 px-6 pb-12 pt-6">
          <p className="text-foam/90">No official 3D model has been published, so this one was rebuilt from public references. Every surface carries one of three grades. It is a visual study, not a survey, and should not be used for construction or purchase decisions.</p>
          {ACCURACY.map((a) => (
            <section key={a.grade}>
              <h3><GradeBadge grade={a.grade} /></h3>
              <p className="mt-1.5 text-mist">{a.summary}</p>
              <ul className="mt-3 space-y-1.5 border-l-2 border-white/15 pl-4">{a.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </section>
          ))}
          <section>
            <h3 className="text-lg">Left out on purpose</h3>
            <ul className="mt-3 space-y-1.5 border-l-2 border-white/15 pl-4">{NOT_MODELLED.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
          {webgl && <button type="button" className="btn btn-solid" onClick={() => { close(); twin().set({ evidence: true }); window.setTimeout(() => openExplorer('aerialSea'), 60) }}>See the grades on the model</button>}
          <section>
            <h3 className="text-lg">Sources</h3>
            <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
              {SOURCES.map((s) => (
                <li key={s.url} className="py-3"><a className="link inline-flex items-baseline gap-1.5 font-semibold" href={s.url} target="_blank" rel="noreferrer">{s.label}<ExternalLink size={13} className="shrink-0" aria-hidden /></a><p className="text-sm text-mist">{s.detail}</p></li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </Modal>
  )
}

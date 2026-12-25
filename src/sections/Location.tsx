import { useState } from 'react'
import { Check, Copy, ExternalLink, Navigation } from 'lucide-react'
import { SitePlan } from '../components/SitePlan'
import { Reveal } from '../components/ui'
import { MAPS, PROPERTY } from '../config'
import { DISTANCES } from '../data/content'

export function Location() {
  const [tab, setTab] = useState<'plan' | 'map'>('plan')
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null)
  const copy = async () => {
    try { await navigator.clipboard.writeText([PROPERTY.name, ...PROPERTY.address].join(', ')); setCopied('ok') } catch { setCopied('fail') }
    window.setTimeout(() => setCopied(null), 3500)
  }
  return (
    <section id="location" data-opaque data-view="context" className="relative bg-[linear-gradient(#03111f,#07304c_60%,#062239)]">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-8 sm:py-32">
        <Reveal className="max-w-2xl"><h2 className="title-lg">Between the coast road and the sand</h2><p className="mt-4 text-lg text-foam/90">The plan uses the same coordinates as the 3D model. Select any area to open it.</p></Reveal>
        <div className="mt-9 grid gap-6 lg:grid-cols-[1.65fr_1fr]">
          <div>
            <div role="group" aria-label="Map type" className="mb-3 flex gap-2">
              <button type="button" className="chip" aria-pressed={tab === 'plan'} onClick={() => setTab('plan')}>Site plan</button>
              <button type="button" className="chip" aria-pressed={tab === 'map'} onClick={() => setTab('map')}>Street map</button>
            </div>
            <div className="overflow-hidden rounded-3xl border border-white/15">
              {tab === 'plan' ? <SitePlan /> : <iframe title="OpenStreetMap showing TimurBay Seafront Residence" src={MAPS.osmEmbed} className="block aspect-[324/266] w-full bg-deep" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
            </div>
            <p className="mt-2 text-sm text-mist">Map data © <a className="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>. {tab === 'map' && <>Map not loading? <a className="link" href={MAPS.osm} target="_blank" rel="noreferrer">Open it on OpenStreetMap</a>.</>}</p>
          </div>
          <div className="flex flex-col gap-6 lg:pt-14">
            <div className="glass rounded-3xl p-6">
              <h3 className="title-md">Address</h3>
              <address className="mt-3 not-italic text-foam">{PROPERTY.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
              <p className="mt-2 text-sm text-mist">{PROPERTY.lat}° N, {PROPERTY.lon}° E, from the mapped footprint</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a className="chip" href={MAPS.googleDirections} target="_blank" rel="noreferrer"><Navigation size={16} aria-hidden />Google Maps</a>
                <a className="chip" href={MAPS.waze} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden />Waze</a>
                <button type="button" className="chip" onClick={copy}>{copied === 'ok' ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}<span aria-live="polite">{copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Copy blocked, select the text' : 'Copy address'}</span></button>
              </div>
            </div>
            <div>
              <h3 className="text-lg">Distances by road</h3>
              <dl className="mt-3 divide-y divide-white/12 border-y border-white/12">
                {DISTANCES.map((x) => <div key={x.place} className="flex justify-between py-2.5"><dt>{x.place}</dt><dd className="font-semibold tabular-nums">{x.km} km</dd></div>)}
              </dl>
              <p className="mt-2 text-sm text-mist">As reported by The Star, 10 June 2022.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

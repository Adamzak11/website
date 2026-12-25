import { useMemo, useState } from 'react'
import { Box, Maximize2 } from 'lucide-react'
import { CompareSlider } from '../components/CompareSlider'
import { Lightbox, type Shot } from '../components/Lightbox'
import { PhotoCredit, Reveal } from '../components/ui'
import { COMPARES, photo, PHOTO_CREDIT, PHOTOS } from '../data/content'
import { RENDERED, renderSrc, VIEWS } from '../data/views'
import { openExplorer } from '../lib/nav'

type Tab = 'compare' | 'photos' | 'renders'
const TABS: [Tab, string][] = [['compare', 'Photo against model'], ['photos', 'Photographs'], ['renders', '3D renders']]

export function Gallery() {
  const [tab, setTab] = useState<Tab>('compare')
  const [index, setIndex] = useState<number | null>(null)
  const [broken, setBroken] = useState<string[]>([])
  const shots = useMemo<(Shot & { view?: string; id: string })[]>(() => tab === 'photos'
    ? PHOTOS.filter((p) => !broken.includes(p.id)).map((p) => ({ id: p.id, src: photo(p.id), alt: p.alt, note: `Photograph from ${PHOTO_CREDIT}` }))
    : RENDERED.filter((v) => !v.startsWith('match')).map((v) => ({ id: v, view: v, src: renderSrc(v), alt: VIEWS[v].label, note: 'Render of the 3D model on this site' })), [tab, broken])
  return (
    <section id="gallery" data-opaque data-view="aerialSea" className="relative bg-[radial-gradient(60%_40%_at_10%_0%,#0b3a5c,transparent),linear-gradient(#03111f,#051c30)]">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-8 sm:py-32">
        <Reveal className="max-w-2xl"><h2 className="title-lg">See how close it gets</h2><p className="mt-4 text-lg text-foam/90">Two operator photographs are lined up with the model from the same spot. Drag the handle to compare them.</p></Reveal>
        <div role="group" aria-label="Gallery type" className="rail -mx-4 mt-8 px-4 sm:mx-0 sm:px-0">
          {TABS.map(([id, l]) => <button key={id} type="button" className="chip shrink-0" aria-pressed={tab === id} onClick={() => { setTab(id); setIndex(null) }}>{l}</button>)}
        </div>
        {tab === 'compare' ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">{COMPARES.map((c) => <CompareSlider key={c.id} photo={c.photo} render={c.render} title={c.title} />)}</div>
        ) : shots.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-white/15 p-8"><p className="text-lg">The photographs could not load. The operator’s website may be unavailable.</p><button type="button" className="chip mt-4" onClick={() => setTab('renders')}>Show the 3D renders</button></div>
        ) : (
          <ul key={tab} className="fade mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {shots.map((s, i) => (
              <li key={s.id} className={i % 7 === 0 ? 'col-span-2 row-span-2' : ''}>
                <button type="button" onClick={() => setIndex(i)} aria-label={`View larger: ${s.alt}`} className={`group relative block size-full overflow-hidden rounded-2xl bg-deep ${i % 7 === 0 ? 'aspect-square lg:aspect-auto' : 'aspect-[4/3]'}`}>
                  <img src={s.src} alt={s.alt} loading="lazy" decoding="async" onError={() => tab === 'photos' && setBroken((b) => [...b, s.id])} className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-abyss/85 to-transparent p-3.5 pt-12 text-left text-sm font-semibold sm:text-[0.95rem]"><span>{s.alt}</span><Maximize2 size={17} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden /></span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <PhotoCredit />
          <button type="button" className="chip" onClick={() => openExplorer('match2')}><Box size={16} aria-hidden />Stand at the photo position</button>
        </div>
      </div>
      <Lightbox shots={shots} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
    </section>
  )
}

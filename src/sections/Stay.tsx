import { Bed, Maximize, Mountain, Users } from 'lucide-react'
import { Photo, PhotoCredit, Reveal } from '../components/ui'
import { CONTACT } from '../config'
import { ROOMS, type Room } from '../data/content'
import { goTo, openExplorer } from '../lib/nav'

const enquire = (r: Room) => { window.dispatchEvent(new CustomEvent('twin:room', { detail: r.id })); goTo('enquire') }

function Card({ r, wide }: { r: Room; wide?: boolean }) {
  return (
    <article className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-white/12 bg-deep/70 ${wide ? 'lg:flex-row' : ''}`}>
      <Photo src={r.photo} alt={r.name} fallback={r.view === 'outGarden' ? 'aerialWest' : r.view === 'outPenthouse' || r.view === 'outSea' ? 'coast' : 'match2'} className={wide ? 'aspect-[16/10] w-full lg:aspect-auto lg:h-[27rem] lg:w-[62%]' : 'aspect-[16/10] w-full'} />
      <div className="flex flex-1 flex-col p-6">
        <h3 className={wide ? 'title-md' : 'text-xl'}>{r.name}</h3>
        <ul className="mt-4 grid gap-2 text-foam/95">
          <li className="flex items-center gap-2.5"><Maximize size={17} className="text-lagoon" aria-hidden />{r.size} m²</li>
          <li className="flex items-center gap-2.5"><Users size={17} className="text-lagoon" aria-hidden />{r.guests} guests</li>
          <li className="flex items-center gap-2.5"><Bed size={17} className="text-lagoon" aria-hidden />{r.beds}</li>
          <li className="flex items-center gap-2.5"><Mountain size={17} className="text-lagoon" aria-hidden />{r.outlook}</li>
        </ul>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <button type="button" className="chip" onClick={() => openExplorer(r.view)}>See the outlook in 3D</button>
          <button type="button" className="chip" onClick={() => enquire(r)} aria-label={`Ask about the ${r.name}`}>Ask about it</button>
        </div>
      </div>
    </article>
  )
}

export function Stay() {
  return (
    <section id="stay" data-opaque data-view="outSeaPool" className="relative bg-[radial-gradient(70%_45%_at_85%_0%,#0b3a5c,transparent),linear-gradient(#03111f,#062239_45%,#03111f)]">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-8 sm:py-32">
        <Reveal className="max-w-2xl">
          <h2 className="title-lg">Seven ways to stay</h2>
          <p className="mt-4 text-lg text-foam/90">Room types as listed by {CONTACT.operator}. Rates and dates are not shown here because they change; ask the operator for both.</p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ROOMS.map((r, i) => <Reveal key={r.id} className={i === 0 ? 'md:col-span-2 lg:col-span-3' : ''}><Card r={r} wide={i === 0} /></Reveal>)}
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-white/12 pt-6 text-foam/90 sm:flex-row sm:justify-between sm:gap-10">
          <p className="max-w-2xl">Check-in from {CONTACT.checkIn}, check-out by {CONTACT.checkOut}. The 3D outlooks are taken from typical balcony positions, not from a specific unit.</p>
          <PhotoCredit className="max-w-md" />
        </div>
      </div>
    </section>
  )
}

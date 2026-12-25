import { useEffect, useRef, useState } from 'react'
import { Box } from 'lucide-react'
import { CREDITS, FEATURES } from '../data/content'
import { GradeBadge } from '../components/ui'
import { openExplorer } from '../lib/nav'
import { twin } from '../store'

/** Scroll-driven walk around the building: each step moves the camera to the feature it describes. */
export function Architecture() {
  const [active, setActive] = useState(0)
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const steps = [...root.current!.querySelectorAll<HTMLElement>('[data-step]')]
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) {
        const i = Number((e.target as HTMLElement).dataset.step)
        setActive(i)
        if (twin().section === 'architecture' && twin().mode === 'story') twin().fly(FEATURES[i].view)
      }
    }, { rootMargin: '-48% 0px -48% 0px' })
    steps.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
  return (
    <section ref={root} id="architecture" data-view="aerialSea" data-time="day" data-frame="0.15,0,-0.2" data-steps className="relative">
      <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-8 sm:pt-36">
        <div className="on-scene max-w-2xl">
          <h2 className="title-lg">Six ideas that shape the building</h2>
          <p className="mt-4 text-lg text-foam">Akipraktis Architect published the project as “Room with a View” in Architecture Malaysia. Scroll to move around each one.</p>
        </div>
        <ol className="mt-[24vh]">
          {FEATURES.map((f, i) => (
            <li key={f.id} data-step={i} className="flex min-h-[92svh] items-end pb-[9svh] md:items-center md:pb-0">
              <article className={`glass w-full max-w-md rounded-3xl p-6 transition-opacity duration-500 sm:p-7 ${active === i ? 'opacity-100' : 'opacity-45'}`}>
                <h3 className="title-md">{f.title}</h3>
                <p className="mt-3 text-foam/95">{f.body}</p>
                <p className="mt-4 border-l-2 border-ember pl-3.5 font-semibold">{f.fact}</p>
                <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-60"><GradeBadge grade={f.grade} /><p className="mt-0.5 text-sm text-mist">{f.basis}</p></div>
                  <button type="button" className="chip" onClick={() => openExplorer(f.view)}><Box size={16} aria-hidden />Look closer</button>
                </div>
              </article>
            </li>
          ))}
        </ol>
        <div className="glass mb-[14vh] rounded-3xl p-6 sm:p-8">
          <h3 className="title-md">Project credits</h3>
          <dl className="mt-5 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {CREDITS.map(([k, v]) => <div key={k}><dt className="text-sm text-mist">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          <p className="mt-5 text-sm text-mist">Credits as printed in Architecture Malaysia, volume 34 issue 3, 2022. The project also won silver in the mid-rise residential category of the 2022 World Prix d’Excellence.</p>
        </div>
      </div>
    </section>
  )
}

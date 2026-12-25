import { useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { goTo, openExplorer, SECTIONS } from '../lib/nav'
import { useTwin } from '../store'
import { Logo } from './Logo'
import { Modal } from './ui'

export function Nav() {
  const section = useTwin((s) => s.section)
  const [open, setOpen] = useState(false)
  const pick = (id: string) => { setOpen(false); window.setTimeout(() => goTo(id), 30) }
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav aria-label="Main" className="glass max-lg:bg-abyss/94! pointer-events-auto mx-auto flex max-w-7xl items-center gap-2 rounded-2xl py-2 pl-4 pr-2">
        <a href="#top" onClick={(e) => { e.preventDefault(); goTo('top') }} className="mr-auto flex items-center gap-3 py-1 font-display text-lg font-semibold tracking-tight">
          <Logo size={30} />TimurBay
        </a>
        <ul className="hidden items-center lg:flex">
          {SECTIONS.filter((s) => s.id !== 'contact').map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={section === s.id ? 'true' : undefined} onClick={(e) => { e.preventDefault(); goTo(s.id) }}
                className="relative block rounded-xl px-3.5 py-2.5 text-[0.93rem] font-semibold text-foam/90 transition-colors hover:bg-white/8 hover:text-white aria-[current]:text-white after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-lagoon after:transition-transform aria-[current]:after:scale-x-100">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-solid ml-1 hidden sm:inline-flex" onClick={() => goTo('enquire')}>Enquire</button>
        <button type="button" className="tool lg:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={22} /></button>
      </nav>

      <Modal open={open} onClose={() => setOpen(false)} label="Menu" className="pointer-events-auto m-0 h-dvh max-h-none w-screen max-w-none bg-abyss/97 p-0 text-white">
        <div className="fade flex min-h-full flex-col px-6 pb-8 pt-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-3 font-display text-lg font-semibold"><Logo size={30} />TimurBay</span>
            <button type="button" className="tool" aria-label="Close menu" onClick={() => setOpen(false)}><X size={24} /></button>
          </div>
          <ul className="my-auto py-6">
            {SECTIONS.map((s, i) => (
              <li key={s.id} className="rise" style={{ animationDelay: `${i * 35}ms` }}>
                <a href={`#${s.id}`} onClick={(e) => { e.preventDefault(); pick(s.id) }} className="flex items-center justify-between border-b border-white/10 py-3.5 font-display text-2xl font-medium tracking-tight">
                  {s.label}<ArrowRight size={20} className="text-lagoon" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn btn-ghost" onClick={() => { setOpen(false); openExplorer() }}>Open 3D</button>
            <button type="button" className="btn btn-solid" onClick={() => pick('enquire')}>Enquire</button>
          </div>
        </div>
      </Modal>
    </header>
  )
}

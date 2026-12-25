import { ArrowUp, ExternalLink, Globe, Mail, MessageCircle, Phone } from 'lucide-react'
import { Logo } from '../components/Logo'
import { CONTACT, PROPERTY } from '../config'
import { goTo, SECTIONS } from '../lib/nav'
import { twin } from '../store'

const LINKS = [
  { Icon: MessageCircle, label: 'WhatsApp', value: CONTACT.phoneDisplay, href: `https://wa.me/${CONTACT.whatsapp}` },
  { Icon: Phone, label: 'Phone', value: CONTACT.phoneDisplay, href: `tel:${CONTACT.phone}` },
  { Icon: Mail, label: 'Email', value: CONTACT.email.replace('@', '@\u200b'), href: `mailto:${CONTACT.email}` },
  { Icon: Globe, label: 'Operator website', value: 'timurbayseafrontresidence.net', href: CONTACT.website },
]

export function Contact() {
  return (
    <footer id="contact" data-opaque data-view="aerialSea" className="dock relative bg-[linear-gradient(#051c30,#03111f_55%)]">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-24 sm:px-8 sm:pt-32">
        <h2 className="title-lg max-w-2xl">Talk to the people who run it</h2>
        <p className="mt-4 max-w-xl text-lg text-foam/90">{CONTACT.operator} ({CONTACT.registration}) handles stays at TimurBay. These details come from its website.</p>
        <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LINKS.map(({ Icon, label, value, href }) => (
            <li key={label}>
              <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className="group flex h-full flex-col rounded-3xl border border-white/14 bg-deep/60 p-5 transition-colors hover:border-lagoon/60 hover:bg-tide/60">
                <Icon size={22} className="text-lagoon" aria-hidden /><span className="mt-6 text-sm text-mist">{label}</span><span className="font-semibold [overflow-wrap:anywhere]">{value}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-20 grid gap-10 border-t border-white/12 pt-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="flex items-center gap-3 font-display text-xl font-semibold tracking-tight"><Logo size={34} />TimurBay Seafront Residence</p>
            <address className="mt-4 not-italic text-foam/85">{PROPERTY.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
          </div>
          <nav aria-label="Footer">
            <h3 className="font-semibold">On this site</h3>
            <ul className="mt-2">{SECTIONS.filter((s) => s.id !== 'contact').map((s) => <li key={s.id}><a className="inline-block py-1.5 text-foam/85 transition-colors hover:text-white" href={`#${s.id}`} onClick={(e) => { e.preventDefault(); goTo(s.id) }}>{s.label}</a></li>)}<li><a className="inline-block py-1.5 text-foam/85 transition-colors hover:text-white" href="#enquire" onClick={(e) => { e.preventDefault(); goTo('enquire') }}>Enquire</a></li></ul>
          </nav>
          <div>
            <h3 className="font-semibold">About the model</h3>
            <ul className="mt-2">
              <li><button type="button" className="py-1.5 text-foam/85 transition-colors hover:text-white" onClick={() => twin().set({ accuracyOpen: true })}>Accuracy report and sources</button></li>
              <li><a className="inline-flex items-center gap-1.5 py-1.5 text-foam/85 transition-colors hover:text-white" href={PROPERTY.website} target="_blank" rel="noreferrer">Property website<ExternalLink size={13} aria-hidden /></a></li>
              <li><a className="inline-flex items-center gap-1.5 py-1.5 text-foam/85 transition-colors hover:text-white" href={PROPERTY.instagram} target="_blank" rel="noreferrer">Instagram<ExternalLink size={13} aria-hidden /></a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex items-end justify-between gap-6 border-t border-white/12 pt-6 text-sm text-mist">
          <p className="max-w-3xl">An independent 3D reconstruction from public references. It is not an official drawing and is not endorsed by the developer, architects or operator. Map data © OpenStreetMap contributors. Photographs belong to their owners.</p>
          <button type="button" className="tool btn-ghost shrink-0 rounded-full!" aria-label="Back to top" onClick={() => goTo('top')}><ArrowUp size={20} /></button>
        </div>
      </div>
    </footer>
  )
}

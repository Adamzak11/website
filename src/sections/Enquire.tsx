import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, Copy, Mail, MessageCircle } from 'lucide-react'
import { CONTACT } from '../config'
import { ROOMS } from '../data/content'
import { Reveal } from '../components/ui'

interface Form { name: string; contact: string; room: string; arrive: string; leave: string; guests: string; note: string }
type Errors = Partial<Record<keyof Form, string>>
const EMPTY: Form = { name: '', contact: '', room: '', arrive: '', leave: '', guests: '2', note: '' }

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const nice = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function validate(f: Form): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Enter your name.'
  const c = f.contact.trim()
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)
  const phone = /^\+?[\d\s()-]{8,20}$/.test(c) && c.replace(/\D/g, '').length >= 8
  if (!email && !phone) e.contact = 'Enter an email address or a phone number with area code.'
  if (!f.arrive) e.arrive = 'Choose an arrival date.'
  else if (f.arrive < iso(new Date())) e.arrive = 'Arrival cannot be in the past.'
  if (!f.leave) e.leave = 'Choose a departure date.'
  else if (f.arrive && f.leave <= f.arrive) e.leave = 'Departure must be after arrival.'
  const g = Number(f.guests)
  if (!Number.isInteger(g) || g < 1 || g > 20) e.guests = 'Enter between 1 and 20 guests.'
  return e
}

function compose(f: Form) {
  const room = ROOMS.find((r) => r.id === f.room)?.name ?? 'No preference yet'
  const nights = Math.round((Date.parse(f.leave) - Date.parse(f.arrive)) / 864e5)
  return [
    `Hello, I would like to ask about a stay at TimurBay Seafront Residence.`, '',
    `Name: ${f.name.trim()}`, `Contact: ${f.contact.trim()}`, `Room type: ${room}`,
    `Arrival: ${nice(f.arrive)}`, `Departure: ${nice(f.leave)} (${nights} ${nights === 1 ? 'night' : 'nights'})`, `Guests: ${f.guests}`,
    ...(f.note.trim() ? ['', f.note.trim()] : []), '', 'Could you tell me the availability and rate? Thank you.',
  ].join('\n')
}

export function Enquire() {
  const [f, setF] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [draft, setDraft] = useState<string | null>(null)
  const [opened, setOpened] = useState<'whatsapp' | 'email' | 'copied' | 'copyfail' | null>(null)
  const form = useRef<HTMLFormElement>(null)
  const result = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const pick = (e: Event) => { setDraft(null); setF((s) => ({ ...s, room: (e as CustomEvent<string>).detail })) }
    window.addEventListener('twin:room', pick)
    return () => window.removeEventListener('twin:room', pick)
  }, [])

  const upd = (k: keyof Form) => (e: { target: { value: string } }) => {
    const next = { ...f, [k]: e.target.value }
    setF(next)
    if (errors[k]) setErrors({ ...errors, [k]: validate(next)[k] })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const er = validate(f)
    setErrors(er)
    const first = (Object.keys(EMPTY) as (keyof Form)[]).find((k) => er[k])
    if (first) { form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return }
    setDraft(compose(f)); setOpened(null)
    requestAnimationFrame(() => result.current?.focus())
  }
  const field = (k: keyof Form) => ({ name: k, id: `f-${k}`, value: f[k], onChange: upd(k), className: 'field', 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `e-${k}` : undefined })
  const label = (k: keyof Form, text: string) => <label htmlFor={`f-${k}`} className="mb-1.5 block font-semibold">{text}</label>
  const err = (k: keyof Form) => errors[k] && <p id={`e-${k}`} className="mt-1.5 text-sm font-semibold text-[#ffb3a8]">{errors[k]}</p>

  const status = { whatsapp: 'WhatsApp should have opened with your draft. It is only sent when you press send there.', email: 'Your email app should have opened with the draft. It is only sent when you send it there.', copied: 'Draft copied. Paste it into any message.', copyfail: 'Copying was blocked by the browser. Select the text above instead.' }

  return (
    <section id="enquire" data-view="courtyard" data-time="night" data-frame="-0.17,0.05,0" className="relative min-h-svh">
      <div aria-hidden className="absolute inset-0 bg-linear-to-l from-abyss/85 via-abyss/45 to-abyss/75 max-lg:bg-abyss/55" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_34rem]">
        <Reveal className="on-scene max-w-md">
          <h2 className="title-lg">Ask about a stay</h2>
          <p className="mt-4 text-lg text-foam">Fill this in and we write the message for you. You send it yourself, straight to {CONTACT.operator}, by WhatsApp or email.</p>
          <p className="mt-4 text-foam">This site is not connected to a booking system. It cannot check availability, take payment or reserve a room.</p>
        </Reveal>
        <div className="glass rounded-3xl p-5 sm:p-8">
          {draft === null ? (
            <form ref={form} noValidate onSubmit={submit} className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div>{label('name', 'Name')}<input {...field('name')} autoComplete="name" />{err('name')}</div>
              <div>{label('contact', 'Email or phone')}<input {...field('contact')} autoComplete="email" />{err('contact')}</div>
              <div className="sm:col-span-2">{label('room', 'Room type')}<select {...field('room')}><option value="">No preference yet</option>{ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
              <div>{label('arrive', 'Arrival')}<input type="date" min={iso(new Date())} {...field('arrive')} />{err('arrive')}</div>
              <div>{label('leave', 'Departure')}<input type="date" min={f.arrive || iso(new Date())} {...field('leave')} />{err('leave')}</div>
              <div>{label('guests', 'Guests')}<input type="number" inputMode="numeric" min={1} max={20} {...field('guests')} />{err('guests')}</div>
              <div className="sm:col-span-2">{label('note', 'Anything else (optional)')}<textarea rows={3} {...field('note')} /></div>
              <button type="submit" className="btn btn-solid sm:col-span-2">Prepare my message</button>
              <p className="text-sm text-mist sm:col-span-2">Your details stay in this browser until you send the message yourself.</p>
            </form>
          ) : (
            <div ref={result} tabIndex={-1} className="outline-none">
              <h3 className="title-md">Your message is ready to send</h3>
              <p className="mt-2 text-foam/95">Nothing has been sent and no room is held yet.</p>
              <pre className="mt-4 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-white/15 bg-abyss/60 p-4 font-sans text-[0.95rem]">{draft}</pre>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <a className="btn btn-solid" href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(draft)}`} target="_blank" rel="noreferrer" onClick={() => setOpened('whatsapp')}><MessageCircle size={18} aria-hidden />Open in WhatsApp</a>
                <a className="btn btn-ghost" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Stay enquiry: TimurBay Seafront Residence')}&body=${encodeURIComponent(draft)}`} onClick={() => setOpened('email')}><Mail size={18} aria-hidden />Open in email</a>
                <button type="button" className="chip justify-center" onClick={() => { navigator.clipboard?.writeText(draft).then(() => setOpened('copied'), () => setOpened('copyfail')) ?? setOpened('copyfail') }}>{opened === 'copied' ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}Copy the text</button>
                <button type="button" className="chip justify-center" onClick={() => setDraft(null)}>Edit details</button>
              </div>
              <p role="status" className="mt-4 min-h-6 text-sm text-foam">{opened && status[opened]}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

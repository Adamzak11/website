import { useEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { ExternalLink } from 'lucide-react'
import type { Grade } from '../data/hotspots'
import { PHOTO_CREDIT, PHOTO_PAGE } from '../data/content'
import { renderSrc } from '../data/views'
import { twin } from '../store'

const GRADE: Record<Grade | 'indoor' | 'unlocated', [string, string]> = {
  verified: ['Verified', '#2ee6d0'],
  derived: ['Derived', '#ffc24a'],
  approximate: ['Approximate', '#ff86a4'],
  indoor: ['Indoors, not modelled', '#a9c6d4'],
  unlocated: ['Location not confirmed', '#a9c6d4'],
}

export function GradeBadge({ grade }: { grade: keyof typeof GRADE }) {
  const [label, color] = GRADE[grade]
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color }}>
      <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: color }} />
      {label}
    </span>
  )
}

/** Operator photograph shown from its original address. Falls back to the twin's own render when it cannot load. */
export function Photo({ src, alt, fallback, className = '', eager = false, credit = false }: { src: string; alt: string; fallback: string; className?: string; eager?: boolean; credit?: boolean }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  return (
    <span className={`relative block overflow-hidden bg-deep ${className}`}>
      <img
        src={failed ? renderSrc(fallback) : src}
        alt={failed ? `${alt} (3D render shown because the photograph could not load)` : alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`size-full object-cover transition-[opacity,transform] duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} group-hover:scale-[1.04]`}
      />
      {credit && loaded && (
        <span className="absolute bottom-2 left-2 rounded-md bg-abyss/75 px-2 py-0.5 text-xs font-medium text-foam">{failed ? '3D render' : `Photo: ${PHOTO_CREDIT}`}</span>
      )}
    </span>
  )
}

export function PhotoCredit({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm text-mist ${className}`}>
      Photographs belong to their owners and load from the operator’s website.{' '}
      <a className="link inline-flex items-center gap-1" href={PHOTO_PAGE} target="_blank" rel="noreferrer">See the originals<ExternalLink size={13} aria-hidden /></a>
    </p>
  )
}

/** Gentle entrance when content scrolls into view. Content stays visible if motion is reduced. */
export function Reveal({ children, className = '', y = 28, delay = 0 }: { children: ReactNode; className?: string; y?: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (twin().reducedMotion || el.getBoundingClientRect().top < window.innerHeight * 0.9) return
    gsap.set(el, { autoAlpha: 0, y })
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.9, delay, ease: 'power3.out', clearProps: 'transform' })
      io.disconnect()
    }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => { io.disconnect(); gsap.killTweensOf(el); gsap.set(el, { clearProps: 'all' }) }
  }, [y, delay])
  return <div ref={ref} className={className}>{children}</div>
}

/** Native dialog: traps focus, closes on Escape and on backdrop click. */
export function Modal({ open, onClose, label, className = '', children }: { open: boolean; onClose: () => void; label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) { d.showModal(); document.body.classList.add('locked') }
    if (!open && d.open) d.close()
    return () => { if (open && twin().mode !== 'full') document.body.classList.remove('locked') }
  }, [open])
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current?.close() }} className={className}>
      {open && children}
    </dialog>
  )
}

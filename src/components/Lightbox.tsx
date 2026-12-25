import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Modal } from './ui'

export interface Shot { src: string; alt: string; note: string }

export function Lightbox({ shots, index, onIndex, onClose }: { shots: Shot[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const start = useRef(0)
  const open = index !== null
  const step = (d: number) => index !== null && onIndex((index + d + shots.length) % shots.length)
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const s = index !== null ? shots[index] : null
  return (
    <Modal open={open} onClose={onClose} label="Image viewer" className="m-0 h-dvh max-h-none w-screen max-w-none bg-abyss/96 p-0 text-white">
      {s && (
        <div className="flex h-full flex-col" onPointerDown={(e) => { start.current = e.clientX }} onPointerUp={(e) => { const d = e.clientX - start.current; if (e.pointerType !== 'mouse' && Math.abs(d) > 50) step(d < 0 ? 1 : -1) }}>
          <div className="flex items-center justify-between px-4 py-3 sm:px-6"><p className="text-sm font-semibold tabular-nums text-mist">{index! + 1} / {shots.length}</p><button type="button" className="tool" aria-label="Close image" onClick={onClose}><X size={24} /></button></div>
          <div className="relative min-h-0 flex-1 px-2 sm:px-20">
            <img key={s.src} src={s.src} alt={s.alt} className="fade size-full object-contain" />
            <button type="button" className="tool btn-ghost absolute left-3 top-1/2 -translate-y-1/2" aria-label="Previous image" onClick={() => step(-1)}><ChevronLeft size={24} /></button>
            <button type="button" className="tool btn-ghost absolute right-3 top-1/2 -translate-y-1/2" aria-label="Next image" onClick={() => step(1)}><ChevronRight size={24} /></button>
          </div>
          <div className="px-5 pb-6 pt-4 text-center"><p className="font-semibold">{s.alt}</p><p className="text-sm text-mist">{s.note}</p></div>
        </div>
      )}
    </Modal>
  )
}

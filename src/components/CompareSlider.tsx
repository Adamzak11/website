import { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { renderSrc } from '../data/views'
import { PHOTO_CREDIT } from '../data/content'

/** Photograph on the left, the 3D model from the matching camera on the right. */
export function CompareSlider({ photo, render, title }: { photo: string; render: string; title: string }) {
  const [v, setV] = useState(50)
  const [failed, setFailed] = useState(false)
  return (
    <figure>
      <div className="relative aspect-[64/45] overflow-hidden rounded-3xl border border-white/15 bg-deep focus-within:ring-2 focus-within:ring-lagoon">
        <img src={renderSrc(render)} alt={`3D model: ${title}`} className="absolute inset-0 size-full object-cover" loading="lazy" />
        {!failed && (
          <>
            <img src={photo} alt={`Photograph: ${title}`} onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} loading="lazy" />
            <span aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_18px_rgb(46_230_208/.9)]" style={{ left: `${v}%` }}>
              <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-abyss"><MoveHorizontal size={22} /></span>
            </span>
            <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-abyss/80 px-2.5 py-1 text-sm font-semibold" style={{ opacity: v > 14 ? 1 : 0 }}>Photograph</span>
            <span className="pointer-events-none absolute right-3 top-3 rounded-lg bg-abyss/80 px-2.5 py-1 text-sm font-semibold" style={{ opacity: v < 86 ? 1 : 0 }}>3D model</span>
            <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label={`Compare photograph and model: ${title}`} aria-valuetext={`${v}% photograph`} className="absolute inset-0 size-full cursor-ew-resize appearance-none opacity-0" style={{ touchAction: 'pan-y' }} />
          </>
        )}
      </div>
      <figcaption className="mt-2.5 text-sm text-mist">{failed ? `${title}. The photograph could not load, so only the model is shown.` : `${title}. Photograph from ${PHOTO_CREDIT}.`}</figcaption>
    </figure>
  )
}

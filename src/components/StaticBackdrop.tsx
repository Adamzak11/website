import { useEffect, useState } from 'react'
import { RENDERED, renderSrc } from '../data/views'
import { useTwin } from '../store'

/** Closest still for viewpoints that have no render of their own. */
const ALIAS: Record<string, string> = { aqua: 'lapPool', patio: 'infinity', corner: 'stripe', lawn: 'courtyard', bbq: 'courtyard', shore: 'coast', river: 'context', road: 'aerialWest', outSeaPool: 'match2', outSea: 'coast', outGarden: 'aerialWest', outFamily: 'match2', outPenthouse: 'coast' }
export const stillFor = (view: string) => renderSrc(RENDERED.includes(view) ? view : ALIAS[view] ?? 'aerialSea')

/** Still renders of the same model for browsers without WebGL. */
export function StaticBackdrop() {
  const view = useTwin((s) => s.view)
  const src = stillFor(view)
  const [layers, setLayers] = useState([src])
  useEffect(() => { setLayers((l) => (l[l.length - 1] === src ? l : [...l.slice(-1), src])) }, [src])
  return (
    <div className="absolute inset-0" role="img" aria-label="Still render of the TimurBay model">
      {layers.map((s) => <img key={s} src={s} alt="" className="fade absolute inset-0 size-full object-cover" style={{ animationDuration: '0.9s' }} />)}
    </div>
  )
}

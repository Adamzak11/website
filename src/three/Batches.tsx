import { useEffect } from 'react'
import type { BufferGeometry } from 'three'
import type { Evidence } from './builder'
import { material } from './materials'

/** Layer used for objects that should appear in planar pool reflections. */
export const REFLECT_LAYER = 1
export const setReflect = (o: { layers: { enable: (n: number) => void } } | null) => { o?.layers.enable(REFLECT_LAYER) }

export function Batches({ parts, castShadow = true, reflect = false }: { parts: { key: string; mat: string; evidence: Evidence; geometry: BufferGeometry }[]; castShadow?: boolean; reflect?: boolean }) {
  useEffect(() => () => parts.forEach((p) => p.geometry.dispose()), [parts])
  return (
    <>
      {parts.map((p) => {
        const flat = p.mat === 'glow' || p.mat === 'halo' || p.mat === 'balustrade'
        return (
          <mesh
            key={p.key}
            ref={reflect ? setReflect : undefined}
            geometry={p.geometry}
            material={material(p.mat, p.evidence)}
            castShadow={castShadow && !flat}
            receiveShadow={!flat}
            raycast={() => null}
          />
        )
      })}
    </>
  )
}

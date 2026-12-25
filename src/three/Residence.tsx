import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { AXIS_N } from '../lib/frame'
import { Batches, setReflect } from './Batches'
import { withEvidence } from './materials'
import { buildResidence } from './residence'
import { tex } from './textures'

/** Raised name on the road-side gables, as seen in the west drone photograph. */
function Signs() {
  const mat = useMemo(() => withEvidence(new MeshStandardMaterial({ map: tex.sign('TIMURBAY'), transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 0), [])
  return (
    <>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-1.78, 42.6, -(AXIS_N + s * 60.1)]} rotation={[0, -Math.PI / 2, 0]} material={mat} raycast={() => null} ref={setReflect}>
          <planeGeometry args={[7, 3.5]} />
        </mesh>
      ))}
    </>
  )
}

export function Residence() {
  const parts = useMemo(buildResidence, [])
  return (
    <group>
      <Batches parts={parts} reflect />
      <Signs />
    </group>
  )
}

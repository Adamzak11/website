import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import type { Quality } from '../store'

export function Effects({ quality }: { quality: Quality }) {
  if (quality === 'low') return null
  if (quality === 'medium') {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={0.38} luminanceThreshold={1.05} luminanceSmoothing={0.35} radius={0.72} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.22} darkness={0.42} />
        <SMAA />
      </EffectComposer>
    )
  }
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO aoRadius={3.2} distanceFalloff={0.6} intensity={2.4} quality="medium" halfRes color="#0b1a26" />
      <Bloom mipmapBlur intensity={0.42} luminanceThreshold={1.02} luminanceSmoothing={0.35} radius={0.76} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.22} darkness={0.45} />
    </EffectComposer>
  )
}

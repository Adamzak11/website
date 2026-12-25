import { AdditiveBlending, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, ShaderMaterial, type Material, type MeshStandardMaterialParameters } from 'three'
import type { Evidence } from './builder'
import { nightU } from './atmosphere'
import { tex } from './textures'

/** 0 = photographic, 1 = evidence overlay. Shared by every material in the scene. */
export const evidenceMix = { value: 0 }
export const EVIDENCE_HEX = ['#2ee6d0', '#ffc24a', '#ff6d93'] as const

/** Global clock shared by water and foliage shaders. */
export const clock = { value: 0 }

/** Adds the evidence tint to any built-in lit material. */
export function withEvidence<T extends Material>(m: T, evidence: Evidence, extra?: (s: { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string }) => void, key = ''): T {
  const tint = new Color(EVIDENCE_HEX[evidence])
  m.onBeforeCompile = (s) => {
    s.uniforms.uEvi = evidenceMix
    s.uniforms.uEviTint = { value: tint }
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uEvi;\nuniform vec3 uEviTint;')
      .replace('#include <opaque_fragment>', `
        float eviLum = clamp(dot(outgoingLight, vec3(.3,.59,.11)), 0., 1.4);
        outgoingLight = mix(outgoingLight, uEviTint * (.06 + eviLum * .78), uEvi * .86);
        if (!(dot(outgoingLight, vec3(1.)) < 1e5)) outgoingLight = vec3(0.);
        #include <opaque_fragment>`)
    extra?.(s)
  }
  m.customProgramCacheKey = () => `evi${key}`
  return m
}

type Def = () => Material
const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, ...p })

const defs: Record<string, (glow: MeshBasicMaterial) => Def> = {
  paint: () => () => std({ roughness: 0.82 }),
  dark: () => () => std({ roughness: 0.6, metalness: 0.15 }),
  glass: () => () => std({ roughness: 0.07, metalness: 0.72, envMapIntensity: 1.25 }),
  balustrade: () => () => std({ color: '#9fc6c6', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.27, side: DoubleSide, depthWrite: false, envMapIntensity: 1.5 }),
  bars: () => () => std({ alphaMap: undefined, map: tex.bars(), alphaTest: 0.42, side: DoubleSide, roughness: 0.6 }),
  fence: () => () => std({ map: tex.fence(), alphaTest: 0.4, side: DoubleSide, roughness: 0.6 }),
  mesh: () => () => std({ map: tex.mesh(), alphaTest: 0.3, side: DoubleSide, roughness: 0.6 }),
  roof: () => () => std({ map: tex.roof(), roughness: 0.55, metalness: 0.3 }),
  gravel: () => () => std({ map: tex.gravel(), roughness: 0.95 }),
  timber: () => () => std({ map: tex.timber(), roughness: 0.62 }),
  paving: () => () => std({ map: tex.paving(), roughness: 0.85 }),
  stone: () => () => std({ map: tex.stone(), roughness: 0.42 }),
  concrete: () => () => std({ map: tex.concrete(), roughness: 0.9 }),
  turf: () => () => std({ map: tex.turf(), roughness: 0.95 }),
  lawn: () => () => std({ map: tex.lawn(), roughness: 0.98 }),
  asphalt: () => () => std({ map: tex.asphalt(), roughness: 0.92 }),
  rubber: () => () => std({ roughness: 0.88 }),
  ctx: () => () => std({ map: tex.windows(), roughness: 0.75 }),
  car: () => () => std({ roughness: 0.28, metalness: 0.45, envMapIntensity: 1.2 }),
  glow: (g) => () => g,
  halo: () => () => haloMaterial,
}

/** Lit windows, lamps and underwater lights; opacity follows the time of day. */
export const glowMaterial = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })

/** Warm light pools on the ground beneath lamps at night. */
export const haloMaterial = new ShaderMaterial({
  transparent: true, depthWrite: false, blending: AdditiveBlending,
  uniforms: { uNight: nightU },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec2 vUv; uniform float uNight; void main(){ float k = pow(1.-vUv.x, 2.2); gl_FragColor = vec4(vec3(1.,.66,.32)*k*.42*uNight, 1.); }',
})

const cache = new Map<string, Material>()
export function material(name: string, evidence: Evidence): Material {
  const key = `${name}|${evidence}`
  let m = cache.get(key)
  if (!m) {
    const def = defs[name]
    if (!def) throw new Error(`Unknown material ${name}`)
    m = def(glowMaterial)()
    if (name !== 'glow' && name !== 'halo') withEvidence(m, evidence)
    cache.set(key, m)
  }
  return m
}

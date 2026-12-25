import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import gsap from 'gsap'
import { ACESFilmicToneMapping, NoToneMapping, PCFShadowMap } from 'three'
import { fromEYN } from './vec'
import { VIEWS } from '../data/views'
import { twin, useTwin, type Quality } from '../store'
import { Atmosphere } from './Atmosphere'
import { CameraRig } from './CameraRig'
import { Effects } from './Effects'
import { Grounds } from './Grounds'
import { ClickProxies, HotspotProjector } from './Hotspots'
import { clock, evidenceMix } from './materials'
import { Residence } from './Residence'
import { Surroundings } from './Surroundings'
import { Vegetation } from './Vegetation'
import { Ocean, Pools } from './Water'

const SETTINGS: Record<Quality, { dpr: [number, number]; shadow: number; map: number; density: number; reflect: boolean }> = {
  low: { dpr: [0.75, 1.25], shadow: 1024, map: 2048, density: 0.4, reflect: false },
  medium: { dpr: [1, 1.5], shadow: 2048, map: 2048, density: 0.7, reflect: true },
  high: { dpr: [1, 2], shadow: 4096, map: 4096, density: 1, reflect: true },
}
const STAGES = 6

/** Mounts the world piece by piece so the loader keeps animating, then compiles shaders. */
function World({ quality }: { quality: Quality }) {
  const q = SETTINGS[quality]
  const [stage, setStage] = useState(0)
  const { gl, scene, camera, invalidate } = useThree()
  const settled = useRef(0)

  useEffect(() => {
    if (stage < STAGES) {
      const id = window.setTimeout(() => { setStage(stage + 1); invalidate() }, 30)
      if (!twin().ready) twin().set({ progress: 0.25 + (stage / STAGES) * 0.6 })
      return () => window.clearTimeout(id)
    }
    gl.shadowMap.needsUpdate = true
    gl.compile(scene, camera)
    if (!twin().ready) twin().set({ progress: 0.92 })
    invalidate()
  }, [stage, gl, scene, camera, invalidate])

  // quality changes rebuild shadows
  useEffect(() => { gl.shadowMap.needsUpdate = true }, [quality, gl])

  useFrame(() => {
    if (stage < STAGES || twin().ready) return
    settled.current++
    if (settled.current === 2) gl.shadowMap.needsUpdate = true
    if (settled.current > 4) twin().set({ ready: true, progress: 1 })
    else invalidate()
  })

  return (
    <>
      <Atmosphere shadowSize={q.shadow} />
      {stage > 0 && <Residence />}
      {stage > 1 && <Grounds mapSize={q.map} />}
      {stage > 2 && <Surroundings />}
      {stage > 3 && <Vegetation density={q.density} />}
      {stage > 4 && <><Pools reflections={q.reflect} /><Ocean /></>}
    </>
  )
}

function Clock() {
  const reduced = useTwin((s) => s.reducedMotion)
  useFrame((_, dt) => { if (!reduced) clock.value += Math.min(dt, 0.05) })
  return null
}

function EvidenceTween() {
  const on = useTwin((s) => s.evidence)
  const reduced = useTwin((s) => s.reducedMotion)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const t = gsap.to(evidenceMix, { value: on ? 1 : 0, duration: reduced ? 0 : 0.9, ease: 'power2.inOut', onUpdate: () => invalidate() })
    return () => { t.kill() }
  }, [on, reduced, invalidate])
  return null
}

function RendererSettings({ quality }: { quality: Quality }) {
  const { gl, scene, camera, invalidate } = useThree()
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { twinDebug: { gl, scene, camera } }) }, [gl, scene, camera])
  useEffect(() => { gl.toneMapping = quality === 'low' ? ACESFilmicToneMapping : NoToneMapping; invalidate() }, [gl, quality, invalidate])
  useEffect(() => useTwin.subscribe(() => invalidate()), [invalidate])
  useEffect(() => {
    const lost = (e: Event) => { e.preventDefault(); twin().set({ webgl: false, ready: true }) }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl])
  return null
}

const step: Record<Quality, Quality> = { high: 'medium', medium: 'low', low: 'low' }

export default function Scene() {
  const quality = useTwin((s) => s.quality)
  const covered = useTwin((s) => s.covered)
  const reduced = useTwin((s) => s.reducedMotion)
  const ready = useTwin((s) => s.ready)
  const autoQuality = useTwin((s) => s.autoQuality)
  const hero = VIEWS.hero
  const [dpr, setDpr] = useState(1)
  const q = SETTINGS[quality]

  return (
    <Canvas
      className="twin-canvas"
      shadows={{ type: PCFShadowMap }}
      frameloop={covered && ready ? 'never' : reduced ? 'demand' : 'always'}
      dpr={[q.dpr[0], Math.max(q.dpr[0], q.dpr[1] * dpr)]}
      gl={{ antialias: quality === 'low', powerPreference: 'high-performance', stencil: false }}
      camera={{ position: fromEYN(hero.pos), fov: hero.fov, near: 0.6, far: 9000 }}
      onPointerMissed={() => { if (twin().mode !== 'story' && !twin().tour.active) twin().set({ panel: null }) }}
      aria-label="Interactive three-dimensional model of TimurBay Seafront Residence"
      role="img"
    >
      <RendererSettings quality={quality} />
      <Clock />
      <World quality={quality} />
      <CameraRig />
      <ClickProxies />
      <HotspotProjector />
      <EvidenceTween />
      <Effects quality={quality} />
      {ready && autoQuality && !covered && (
        <PerformanceMonitor
          ms={400}
          iterations={8}
          bounds={() => [26, 50]}
          flipflops={2}
          onDecline={() => { if (dpr > 0.7) setDpr(0.65); else twin().set({ quality: step[twin().quality] }) }}
        />
      )}
    </Canvas>
  )
}

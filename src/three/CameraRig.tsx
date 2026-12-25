import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import gsap from 'gsap'
import { MathUtils, type PerspectiveCamera, TOUCH, Vector3 } from 'three'
import type { OrbitControls as OrbitImpl } from 'three-stdlib'
import { VIEWS } from '../data/views'
import { groundY } from '../data/geo'
import { clamp } from '../lib/frame'
import { fromEYN } from './vec'
import { cameraBus, telemetry, twin, useTwin } from '../store'

const CENTER = new Vector3(8, 0, -24.3)
/** The opening shot starts far out over the sea and settles on the hero view. */
const INTRO = { pos: fromEYN([430, 150, 210]), target: fromEYN([20, 8, 24]), fov: 46 }

/** Widen the lens on narrow screens so the building still fits. */
export function fitFov(fov: number, aspect: number) {
  if (aspect >= 1.35) return fov
  const k = Math.min(1.75, Math.pow(1.35 / aspect, 0.72))
  return Math.min(80, 2 * MathUtils.radToDeg(Math.atan(Math.tan(MathUtils.degToRad(fov) / 2) * k)))
}

/** Interpolates around the site when both ends are outside it, otherwise over the roofs. */
function path(p0: Vector3, p1: Vector3, t: number, out: Vector3) {
  const a = p0.clone().sub(CENTER), b = p1.clone().sub(CENTER)
  const ra = Math.hypot(a.x, a.z), rb = Math.hypot(b.x, b.z)
  const dist = p0.distanceTo(p1)
  const lift = Math.sin(Math.PI * t)
  if (ra > 62 && rb > 62) {
    const aa = Math.atan2(a.z, a.x)
    let d = Math.atan2(b.z, b.x) - aa
    if (d > Math.PI) d -= Math.PI * 2
    if (d < -Math.PI) d += Math.PI * 2
    const r = MathUtils.lerp(ra, rb, t) + lift * Math.max(0, 105 - Math.min(ra, rb)) * Math.min(1, Math.abs(d) * 0.8)
    const h = MathUtils.lerp(p0.y, p1.y, t) + lift * Math.min(42, Math.abs(d) * 16)
    return out.set(CENTER.x + Math.cos(aa + d * t) * r, h, CENTER.z + Math.sin(aa + d * t) * r)
  }
  out.lerpVectors(p0, p1, t)
  const clear = dist > 46 ? Math.max(0, 62 - Math.max(p0.y, p1.y)) * Math.min(1, (dist - 46) / 70) : dist * 0.06
  out.y += lift * clear
  return out
}

export function CameraRig() {
  const { camera, gl, size, invalidate } = useThree()
  const cam = camera as PerspectiveCamera
  const controls = useRef<OrbitImpl>(null)
  const mode = useTwin((s) => s.mode)
  const view = useTwin((s) => s.view)
  const tick = useTwin((s) => s.viewTick)
  const autoOrbit = useTwin((s) => s.autoOrbit)
  const reduced = useTwin((s) => s.reducedMotion)
  const ready = useTwin((s) => s.ready)
  const frame = useTwin((s) => s.frame)
  const sheet = useTwin((s) => s.mode === 'full' && (!!s.panel || s.tour.active))
  const st = useMemo(() => ({
    pos: fromEYN(VIEWS.hero.pos), target: fromEYN(VIEWS.hero.target), fov: VIEWS.hero.fov ?? 45,
    tween: null as gsap.core.Tween | null, flying: false, settle: 0, px: 0, py: 0, sx: 0, sy: 0, drift: 0, frames: 0, stamp: 0, ox: 0, oy: 0,
  }), [])

  useEffect(() => {
    const v = VIEWS[view] ?? VIEWS.hero
    const p1 = fromEYN(v.pos), t1 = fromEYN(v.target), f1 = v.fov ?? 45
    if (v.time && twin().time !== v.time) twin().set({ time: v.time })
    st.tween?.kill()
    if (reduced || !twin().ready) {
      st.pos.copy(p1); st.target.copy(t1); st.fov = f1
      cam.position.copy(p1); controls.current?.target.copy(t1); cam.lookAt(t1)
      cam.fov = fitFov(f1, cam.aspect); cam.updateProjectionMatrix()
      controls.current?.update()
      st.flying = false
      invalidate()
      return
    }
    const p0 = cam.position.clone()
    const t0 = mode === 'story' ? st.target.clone() : controls.current?.target.clone() ?? st.target.clone()
    const f0 = st.fov
    const o = { t: 0 }
    st.flying = true
    st.tween = gsap.to(o, {
      t: 1, duration: clamp(1.1 + p0.distanceTo(p1) / 130, 1.3, 3.6), ease: 'power2.inOut',
      onUpdate: () => {
        path(p0, p1, o.t, st.pos)
        st.target.lerpVectors(t0, t1, Math.min(1, o.t * 1.08))
        st.fov = MathUtils.lerp(f0, f1, o.t)
        invalidate()
      },
      onComplete: () => { st.flying = false; st.settle = 0; controls.current?.target.copy(st.target); controls.current?.update() },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, tick, reduced])
  useEffect(() => () => { st.tween?.kill() }, [st])

  // opening move, played once when the scene is ready and the page starts at the top
  useEffect(() => {
    const s = twin()
    if (!ready || s.reducedMotion || s.mode !== 'story' || s.view !== 'hero') return
    const p1 = fromEYN(VIEWS.hero.pos), t1 = fromEYN(VIEWS.hero.target), f1 = VIEWS.hero.fov!
    const o = { t: 0 }
    st.pos.copy(INTRO.pos); st.target.copy(INTRO.target); st.fov = INTRO.fov; st.flying = true
    st.tween?.kill()
    st.tween = gsap.to(o, {
      t: 1, duration: 5.2, ease: 'power3.out',
      onUpdate: () => { path(INTRO.pos, p1, o.t, st.pos); st.target.lerpVectors(INTRO.target, t1, o.t); st.fov = MathUtils.lerp(INTRO.fov, f1, o.t) },
      onComplete: () => { st.flying = false; st.settle = 0 },
    })
  }, [ready, st])

  // hand over between the scripted camera and the orbit controls
  useEffect(() => {
    const c = controls.current
    if (!c) return
    gl.domElement.style.touchAction = mode === 'full' ? 'none' : 'pan-y'
    if (mode === 'story') {
      if (!st.flying) { st.pos.copy(cam.position); st.target.copy(c.target); st.settle = 0 }
    } else if (!st.flying) {
      c.target.copy(st.target)
      c.update()
    }
  }, [mode, gl, cam, st])

  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { st.px = (e.clientX / window.innerWidth) * 2 - 1; st.py = (e.clientY / window.innerHeight) * 2 - 1 } }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [st])

  useEffect(() => {
    const spin = (rad: number, zoom: number) => {
      const c = controls.current
      if (!c) return
      st.tween?.kill(); st.flying = false
      const from = cam.position.clone().sub(c.target)
      const o = { t: 0 }
      const len = clamp(from.length() * zoom, 7, 520)
      const step = () => {
        const v = from.clone().applyAxisAngle(new Vector3(0, 1, 0), rad * o.t).setLength(MathUtils.lerp(from.length(), len, o.t))
        cam.position.copy(c.target).add(v)
        c.update(); invalidate()
      }
      if (twin().reducedMotion) { o.t = 1; step(); return }
      st.tween = gsap.to(o, { t: 1, duration: 0.55, ease: 'power2.out', onUpdate: step })
    }
    const z = (e: Event) => spin(0, (e as CustomEvent<number>).detail)
    const r = (e: Event) => spin((e as CustomEvent<number>).detail, 1)
    cameraBus.addEventListener('zoom', z)
    cameraBus.addEventListener('orbit', r)
    return () => { cameraBus.removeEventListener('zoom', z); cameraBus.removeEventListener('orbit', r) }
  }, [cam, st, invalidate])

  useEffect(() => { cam.aspect = size.width / size.height; cam.fov = fitFov(st.fov, cam.aspect); cam.updateProjectionMatrix() }, [size, cam, st])

  const tmp = useMemo(() => ({ v: new Vector3(), up: new Vector3(0, 1, 0), r: new Vector3() }), [])
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const c = controls.current
    const story = mode === 'story'
    if (story || st.flying) {
      st.settle = Math.min(1, st.settle + dt / 2.5)
      const idle = story && !reduced ? st.settle * (st.flying ? 0 : 1) : 0
      st.sx = MathUtils.damp(st.sx, st.px, 2.2, dt)
      st.sy = MathUtils.damp(st.sy, st.py, 2.2, dt)
      st.drift += dt * idle
      const v = tmp.v.subVectors(st.pos, st.target)
      const plan = Math.abs(v.x) + Math.abs(v.z) < 3
      const yaw = plan ? 0 : (Math.sin(st.drift * 0.11) * 0.07 + st.sx * -0.035) * idle
      v.applyAxisAngle(tmp.up, yaw)
      cam.position.copy(st.target).add(v)
      if (!plan) cam.position.y += -st.sy * v.length() * 0.018 * idle
      cam.lookAt(st.target)
      if (c) c.target.copy(st.target)
      const f = fitFov(st.fov, cam.aspect)
      if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix() }
    } else if (c) {
      const t = c.target
      const x = clamp(t.x, -150, 240), z = clamp(t.z, -260, 220), y = clamp(t.y, -4, 52)
      if (x !== t.x || y !== t.y || z !== t.z) t.set(x, y, z)
      c.update()
    }
    // slide the picture beside the page content without moving the camera
    const wide = cam.aspect > 1.15
    const fx = mode === 'full' || !wide ? 0 : frame[0], fy = mode === 'full' ? (sheet && !wide ? -0.19 : 0) : wide ? frame[1] : frame[2]
    st.ox = reduced ? fx : MathUtils.damp(st.ox, fx, 2.6, dt)
    st.oy = reduced ? fy : MathUtils.damp(st.oy, fy, 2.6, dt)
    if (Math.abs(st.ox) + Math.abs(st.oy) > 0.001) cam.setViewOffset(size.width, size.height, -st.ox * size.width, -st.oy * size.height, size.width, size.height)
    else if (cam.view?.enabled) cam.clearViewOffset()

    const floor = Math.max(groundY(cam.position.x, -cam.position.z), -1.7) + 1.15
    if (cam.position.y < floor) cam.position.y = floor

    const d = cam.getWorldDirection(tmp.r)
    telemetry.heading = (Math.atan2(d.x, -d.z) * 180) / Math.PI
    telemetry.altitude = cam.position.y
    telemetry.distance = cam.position.distanceTo(st.flying || story ? st.target : c?.target ?? st.target)
    st.frames++
    const now = performance.now()
    if (now - st.stamp > 1000) { telemetry.fps = Math.round((st.frames * 1000) / (now - st.stamp)); st.frames = 0; st.stamp = now }
  })

  return (
    <OrbitControls
      ref={controls}
      enabled={mode !== 'story'}
      enableZoom={mode === 'full'}
      enablePan={mode === 'full'}
      enableDamping={!reduced}
      dampingFactor={0.07}
      rotateSpeed={0.55}
      zoomSpeed={0.8}
      minDistance={7}
      maxDistance={520}
      maxPolarAngle={1.55}
      autoRotate={autoOrbit && mode !== 'story'}
      autoRotateSpeed={0.5}
      touches={{ ONE: TOUCH.ROTATE, TWO: mode === 'full' ? TOUCH.DOLLY_PAN : TOUCH.ROTATE }}
      onStart={() => {
        st.tween?.kill()
        st.flying = false
        if (twin().tour.playing) twin().set({ tour: { ...twin().tour, playing: false } })
      }}
    />
  )
}

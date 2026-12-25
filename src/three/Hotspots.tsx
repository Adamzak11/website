import { useCallback, useEffect, useMemo } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Box3, Ray, Vector3 } from 'three'
import { AXIS_N, ROOF_Y } from '../lib/frame'
import { fromEYN } from './vec'
import { HOTSPOTS } from '../data/hotspots'
import { markerEls, markerLayer, openHotspot } from '../lib/markers'
import { twin, useTwin } from '../store'

const box = (e0: number, e1: number, n0: number, n1: number, y0: number, y1: number) => new Box3(new Vector3(e0, y0, -n1), new Vector3(e1, y1, -n0))
const mirror = (n: number) => 2 * AXIS_N - n
/** Leg and wing volumes of both blocks, used for occlusion and clicking. */
export const BLOCKS: { id: string; box: Box3 }[] = [
  { id: 'south', box: box(-14, 6, -27, 15.7, 0, ROOF_Y + 1) },
  { id: 'south', box: box(-2, 58, -45.4, -18, 0, ROOF_Y + 1) },
  { id: 'north', box: box(-14, 6, mirror(15.7), mirror(-27), 0, ROOF_Y + 1) },
  { id: 'north', box: box(-2, 58, mirror(-18), mirror(-41), 0, ROOF_Y + 1) },
]
const PROXIES: { id: string; box: Box3 }[] = [
  ...BLOCKS,
  { id: 'podium', box: box(-60, -15, -77, 64, 0, 14) },
  { id: 'portal', box: box(-6, 16, 16, 33, 0, 9) },
  { id: 'lap', box: box(25, 66, -9.2, 3.4, -0.2, 0.5) },
  { id: 'aqua', box: box(27, 65, 9.6, 15, -0.2, 0.6) },
  { id: 'patio', box: box(63, 70, 23, 29.800, -0.2, 1) },
  { id: 'infinity', box: box(42, 74, 14.8, 36, -0.3, 0.5) },
  { id: 'play', box: box(64, 80, 44, 98, -0.2, 2.6) },
  { id: 'tennis', box: box(58, 77, -90, -57, -0.2, 1.5) },
  { id: 'beach', box: box(84, 132, -130, 220, -3.4, -1.3) },
  { id: 'swiss', box: box(-60, 60, 118, 250, 0, 27) },
]

export function ClickProxies() {
  const interactive = useTwin((s) => s.mode !== 'story')
  if (!interactive) return null
  return (
    <group>
      {PROXIES.map((p, i) => {
        const c = p.box.getCenter(new Vector3()), s = p.box.getSize(new Vector3())
        return (
          <mesh
            key={i}
            position={c}
            visible={false}
            onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta < 6) openHotspot(p.id) }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; markerEls.get(p.id)?.setAttribute('data-hover', '1') }}
            onPointerOut={() => { document.body.style.cursor = ''; markerEls.get(p.id)?.removeAttribute('data-hover') }}
          >
            <boxGeometry args={[s.x, s.y, s.z]} />
          </mesh>
        )
      })}
    </group>
  )
}

export function HotspotProjector() {
  const pts = useMemo(() => HOTSPOTS.map((h) => ({ id: h.id, p: fromEYN(h.at) })), [])
  const t = useMemo(() => ({ v: new Vector3(), ray: new Ray(), hit: new Vector3(), d: new Vector3() }), [])
  const get = useThree((s) => s.get)
  const place = useCallback(() => {
    if (!markerEls.size) return
    const { camera, size } = get()
    // keep markers clear of the heading in the page view
    const shift = markerLayer.el?.getBoundingClientRect().top ?? 0
    const top = twin().mode === 'inline' ? (size.width < 640 ? 218 : 232) : 76
    for (const { id, p } of pts) {
      const el = markerEls.get(id)
      if (!el) continue
      t.v.copy(p).project(camera)
      const x = (t.v.x * 0.5 + 0.5) * size.width
      const y = (-t.v.y * 0.5 + 0.5) * size.height - shift
      const dist = camera.position.distanceTo(p)
      const off = t.v.z > 1 || x < 12 || x > size.width - 12 || y < top || y > size.height - 90 || dist > 520
      let hidden = false
      if (!off) {
        t.ray.origin.copy(camera.position)
        t.ray.direction.copy(t.d.subVectors(p, camera.position).normalize())
        for (const b of BLOCKS) {
          if (b.id === id) continue
          const h = t.ray.intersectBox(b.box, t.hit)
          if (h && h.distanceTo(camera.position) < dist - 2) { hidden = true; break }
        }
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      const state = off ? 'off' : hidden ? 'hidden' : 'on'
      if (el.dataset.state !== state) el.dataset.state = state
      el.style.zIndex = String(Math.max(1, 1000 - Math.round(dist)))
    }
  }, [get, pts, t])
  useFrame(place)
  // the canvas may be idle (reduced motion) while the page scrolls under it
  useEffect(() => {
    window.addEventListener('scroll', place, { passive: true })
    return () => window.removeEventListener('scroll', place)
  }, [place])
  return null
}

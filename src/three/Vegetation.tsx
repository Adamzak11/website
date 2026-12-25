import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Matrix4, Quaternion, Vector3, type BufferGeometry, type InstancedMesh, type Material } from 'three'
import * as site from '../data/site'
import { coastE, groundY } from '../data/geo'
import { inPoly, rng, type EN } from '../lib/frame'
import { setReflect } from './Batches'
import { blocked, forestAt } from './groundMap'
import { plantLibrary } from './plants'

interface Inst { e: number; y: number; n: number; s: number; yaw: number; sy?: number; tint?: string }

function Instances({ geometry, material, items, cast = true, reflect = false }: { geometry: BufferGeometry; material: Material; items: Inst[]; cast?: boolean; reflect?: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current!
    const mat = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), c = new Color()
    items.forEach((it, i) => {
      q.setFromAxisAngle(up, it.yaw)
      mat.compose(new Vector3(it.e, it.y, -it.n), q, new Vector3(it.s, it.sy ?? it.s, it.s))
      m.setMatrixAt(i, mat)
      m.setColorAt(i, c.set(it.tint ?? '#ffffff'))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
    if (reflect) setReflect(m)
  }, [items, reflect])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={cast} receiveShadow raycast={() => null} />
}

const inside = (poly: EN[], r: () => number): EN => {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  for (let i = 0; i < 60; i++) {
    const e = x0 + r() * (x1 - x0), n = y0 + r() * (y1 - y0)
    if (inPoly(e, n, poly)) return [e, n]
  }
  return poly[0]
}

export function Vegetation({ density }: { density: number }) {
  const lib = useMemo(plantLibrary, [])
  const sets = useMemo(() => {
    const r = rng(1234)
    const tints = ['#ffffff', '#f1ffe0', '#e4f0cc', '#fff7d8', '#dcebd0']
    const mk = (list: site.Tree[], site0 = true): Inst[] => list.filter((t) => t[2] > 0).map(([e, n, s]) => ({ e, n, s: s * (0.92 + r() * 0.16), y: site0 && e < 74 ? 0.02 : groundY(e, n), yaw: r() * 6.28, tint: tints[Math.floor(r() * tints.length)] }))
    const coconut = mk(site.COCONUTS)
    const broad = mk(site.SMALL_TREES)
    const tall = mk(site.BEACH_COCONUTS, false)
    const casuarina = mk(site.CASUARINAS, false).filter((_, i) => i % 2 === 0).map((t, i) => ({ ...t, e: t.e + (i % 3) * 2.500, s: t.s * (0.78 + r() * 0.4), sy: t.s * (0.8 + r() * 0.35) }))
    const fan: Inst[] = site.PLANTERS.map((p, i) => ({ e: p.e, n: p.n, y: 0.6, s: i < 5 ? 1.15 : 1, yaw: r() * 6, tint: tints[i % 3] }))

    const shrub: Inst[] = []
    const G = ['#ffffff', '#e4ffd0', '#fff3c4', '#d9f0b8', '#ffd9c8']
    for (const bed of site.BEDS) {
      const xs = bed.poly.map((p) => p[0]), ys = bed.poly.map((p) => p[1])
      const area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) * 0.6
      for (let i = 0; i < area * 0.8 * density; i++) {
        const [e, n] = inside(bed.poly, r)
        shrub.push({ e, n, y: bed.h, s: 0.7 + r() * 0.7, yaw: r() * 6, tint: G[Math.floor(r() * G.length)] })
      }
    }
    for (const p of site.PLANTERS) for (let i = 0; i < 12; i++) shrub.push({ e: p.e + (r() - 0.5) * (p.s - 0.9), n: p.n + (r() - 0.5) * (p.s - 0.9), y: 0.58, s: 0.7 + r() * 0.35, yaw: r() * 6, tint: G[i % 4] })
    for (const h of site.HEDGES) for (let e = h.e0 + 0.4; e < h.e1; e += 0.55) shrub.push({ e, n: (h.n0 + h.n1) / 2 + (r() - 0.5) * 0.2, y: h.h - 0.05, s: 0.55 + r() * 0.2, yaw: r() * 6, tint: '#fff3b0' })
    for (let n = -88; n < 100; n += 1.4 / density) {
      if (n > -9 && n < 38) continue
      shrub.push({ e: 79.5 + r() * 2.500, n, y: groundY(80, n), s: 0.9 + r() * 0.7, yaw: r() * 6, tint: G[Math.floor(r() * 4)] })
    }

    // scrub belt on the beach side of the fence, open in front of the infinity edge
    for (let i = 0; i < 520 * density; i++) {
      const n = r() > 0.45 ? 40 + r() * 170 : -10 - r() * 92
      const e = 84.5 + r() ** 1.6 * 17
      shrub.push({ e, n, y: groundY(e, n) - 0.1, s: 0.8 + r() * 1.300, yaw: r() * 6, tint: G[Math.floor(r() * 4)] })
    }

    // roadside trees along the frontage (aerial imagery shows a continuous row either side of the service road)
    const street: Inst[] = []
    for (let n = -88; n < 100; n += 7.5) {
      if (n > 22 && n < 52) continue
      street.push({ e: -81 + r() * 1.500, n: n + r() * 2, y: 0, s: 0.9 + r() * 0.35, yaw: r() * 6 })
      street.push({ e: -95.500 + r() * 2, n: n + 3 + r() * 2, y: -0.1, s: 1.2 + r() * 0.5, yaw: r() * 6 })
    }

    const forest: Inst[] = []
    const greens = ['#3f6b2c', '#4b7a33', '#5a8a3c', '#35602a', '#6a9446', '#486f2f']
    const target = Math.round(2300 * density)
    for (let i = 0; i < target * 9 && forest.length < target; i++) {
      const e = -470 + r() * 640, n = -530 + r() * 1060
      const f = forestAt(e, n)
      if (!f && r() > 0.13) continue
      if (blocked(e, n, f ? 4 : 7)) continue
      const s = (f ? 4.2 : 2.8) + r() * 2.8
      forest.push({ e, n, s, sy: s * (0.8 + r() * 0.5), y: -0.1 + s * 0.55, yaw: r() * 6, tint: greens[Math.floor(r() * greens.length)] })
    }
    // coastal belt north and south of the lot
    const extraPalms: Inst[] = []
    for (let i = 0; i < 90 * density; i++) {
      const n = r() > 0.42 ? 200 + r() * 320 : -110 - r() * 130
      const e = coastE(n) - 80 - r() * 26
      extraPalms.push({ e, n, y: groundY(e, n), s: 0.85 + r() * 0.35, yaw: r() * 6, tint: tints[Math.floor(r() * 5)] })
    }
    // plantation on the southern parcel, as standing in the 2022 west drone photograph
    for (let i = 0; i < 170 * density; i++) {
      const e = -30 + r() * 118, n = -112 - r() * 116
      extraPalms.push({ e, n, y: groundY(e, n), s: 0.55 + r() * 0.35, yaw: r() * 6, tint: tints[Math.floor(r() * 5)] })
    }
    return { coconut, broad: [...broad, ...street], tall: [...tall, ...extraPalms], casuarina, fan, shrub, forest }
  }, [density])

  return (
    <group>
      <Instances geometry={lib.coconut.wood} material={lib.coconut.bark} items={sets.coconut} reflect />
      <Instances geometry={lib.coconut.leaf} material={lib.coconut.foliage} items={sets.coconut} reflect />
      <Instances geometry={lib.coconutTall.wood} material={lib.coconutTall.bark} items={sets.tall} />
      <Instances geometry={lib.coconutTall.leaf} material={lib.coconutTall.foliage} items={sets.tall} />
      <Instances geometry={lib.fan.wood} material={lib.fan.bark} items={sets.fan} reflect />
      <Instances geometry={lib.fan.leaf} material={lib.fan.foliage} items={sets.fan} reflect />
      <Instances geometry={lib.broad.wood} material={lib.broad.bark} items={sets.broad} />
      <Instances geometry={lib.broad.leaf} material={lib.broad.foliage} items={sets.broad} reflect />
      <Instances geometry={lib.casuarina.wood} material={lib.casuarina.bark} items={sets.casuarina} />
      <Instances geometry={lib.casuarina.leaf} material={lib.casuarina.foliage} items={sets.casuarina} />
      <Instances geometry={lib.shrub.leaf} material={lib.shrub.foliage} items={sets.shrub} cast={false} reflect />
      <Instances geometry={lib.blob.leaf} material={lib.blob.foliage} items={sets.forest} cast={false} />
    </group>
  )
}

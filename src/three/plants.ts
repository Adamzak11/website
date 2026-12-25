import { BufferAttribute, BufferGeometry, Color, DoubleSide, IcosahedronGeometry, MeshStandardMaterial, type Texture } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { rng } from '../lib/frame'
import { atmo, sunPowerU } from './atmosphere'
import { clock, withEvidence } from './materials'
import { tex } from './textures'
import type { Evidence } from './builder'

type P3 = [number, number, number]
class Soup {
  p: number[] = []; n: number[] = []; t: number[] = []; i: number[] = []; s: number[] = []
  quad(a: P3, b: P3, c: P3, d: P3, uv: number[], normals: [P3, P3, P3, P3], sway: [number, number, number, number]) {
    const k = this.p.length / 3
    this.p.push(...a, ...b, ...c, ...d)
    normals.forEach((q) => { const l = Math.hypot(...q) || 1; this.n.push(q[0] / l, q[1] / l, q[2] / l) })
    this.t.push(...uv)
    this.s.push(...sway)
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  build() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3))
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.n), 3))
    g.setAttribute('uv', new BufferAttribute(new Float32Array(this.t), 2))
    g.setAttribute('sway', new BufferAttribute(new Float32Array(this.s), 1))
    g.setIndex(this.i)
    return g
  }
}

function trunk(height: number, r0: number, r1: number, lean: number, seg = 7, rings = 7) {
  const s = new Soup()
  const at = (t: number, a: number): P3 => {
    const rad = r0 + (r1 - r0) * t + (t < 0.08 ? r0 * 0.5 * (1 - t / 0.08) : 0)
    return [Math.cos(a) * rad + lean * t * t, height * t, Math.sin(a) * rad]
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2, t0 = j / rings, t1 = (j + 1) / rings
    const n0: P3 = [Math.cos(a0), 0, Math.sin(a0)], n1: P3 = [Math.cos(a1), 0, Math.sin(a1)]
    s.quad(at(t0, a1), at(t0, a0), at(t1, a0), at(t1, a1), [1, t0, 0, t0, 0, t1, 1, t1], [n1, n0, n0, n1], [0, 0, 0.25 * t1, 0.25 * t1])
  }
  return s.build()
}

/** Coconut palm crown: arching V-folded fronds. */
function coconutCrown(height: number, lean: number, fronds: number, len: number, seed: number) {
  const s = new Soup()
  const r = rng(seed)
  const segs = 5
  for (let f = 0; f < fronds; f++) {
    const yaw = (f / fronds) * Math.PI * 2 * 2.618 + r() * 0.3
    const lift = 1.05 - (f / fronds) * 1.25
    const L = len * (0.85 + r() * 0.25)
    const pts: P3[] = []
    let x = 0, y = 0, ang = lift
    for (let k = 0; k <= segs; k++) {
      pts.push([lean + Math.cos(yaw) * x, height + y, Math.sin(yaw) * x])
      x += (Math.cos(ang) * L) / segs
      y += (Math.sin(ang) * L) / segs
      ang -= 0.34 + r() * 0.06
    }
    const side: P3 = [-Math.sin(yaw), 0, Math.cos(yaw)]
    const w = (k: number) => 0.95 * Math.sin(Math.PI * Math.min(1, 0.25 + (k / segs) * 0.75)) ** 0.6 + 0.12
    for (let k = 0; k < segs; k++) {
      const a = pts[k], c = pts[k + 1]
      for (const q of [-1, 1]) {
        const w0 = w(k) * q, w1 = w(k + 1) * q
        const drop = 0.42
        const A: P3 = [a[0] + side[0] * w0, a[1] - Math.abs(w0) * drop, a[2] + side[2] * w0]
        const C: P3 = [c[0] + side[0] * w1, c[1] - Math.abs(w1) * drop, c[2] + side[2] * w1]
        const nrm: P3 = [side[0] * q * 0.4 + Math.cos(yaw) * 0.25, 0.9, side[2] * q * 0.4 + Math.sin(yaw) * 0.25]
        const v = q < 0 ? 0 : 1
        const s0 = 0.3 + (k / segs) * 0.9, s1 = 0.3 + ((k + 1) / segs) * 0.9
        s.quad(a, c, C, A, [k / segs, 0.5, (k + 1) / segs, 0.5, (k + 1) / segs, v, k / segs, v], [nrm, nrm, nrm, nrm], [s0, s1, s1, s0])
      }
    }
  }
  return s.build()
}

/** Fan palm (Livistona type) used in the pool-deck planters. */
function fanCrown(height: number, leaves: number, seed: number) {
  const s = new Soup()
  const r = rng(seed)
  for (let i = 0; i < leaves; i++) {
    const yaw = i * 2.39996 + r() * 0.2
    const pitch = 1.15 - (i / leaves) * 1.75
    const pet = 0.55 + r() * 0.35
    const size = 0.92 + r() * 0.3
    const dir: P3 = [Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)]
    const side: P3 = [-Math.sin(yaw), 0, Math.cos(yaw)]
    const tilt = pitch - 0.75
    const up: P3 = [Math.cos(yaw) * Math.cos(tilt), Math.sin(tilt), Math.sin(yaw) * Math.cos(tilt)]
    const o: P3 = [dir[0] * pet, height + dir[1] * pet, dir[2] * pet]
    const mid = 0.25
    const nrm: P3 = [dir[0] * 0.6, 0.8 + dir[1] * 0.4, dir[2] * 0.6]
    for (const q of [-1, 1]) {
      const e = size * q
      const A: P3 = [o[0] - up[0] * size * 0.8, o[1] - up[1] * size * 0.8, o[2] - up[2] * size * 0.8]
      const B: P3 = [A[0] + side[0] * e, A[1] - mid * size, A[2] + side[2] * e]
      const C: P3 = [B[0] + up[0] * size * 2, B[1] + up[1] * size * 2 - 0.3, B[2] + up[2] * size * 2]
      const D: P3 = [A[0] + up[0] * size * 2, A[1] + up[1] * size * 2 - 0.12, A[2] + up[2] * size * 2]
      const u = q < 0 ? 0 : 1
      s.quad(A, B, C, D, [0.5, 0, u, 0, u, 1, 0.5, 1], [nrm, nrm, nrm, nrm], [0.3, 0.4, 0.9, 0.8])
    }
  }
  return s.build()
}

/** Cloud of leaf cards on an ellipsoid with outward normals for soft, volumetric shading. */
function canopy(cy: number, rx: number, ry: number, cards: number, size: number, seed: number, droop = 0) {
  const s = new Soup()
  const r = rng(seed)
  for (let i = 0; i < cards; i++) {
    const t = Math.acos(1 - 2 * ((i + 0.5) / cards))
    const a = i * 2.39996
    const k = 0.62 + r() * 0.4
    const dir: P3 = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]
    const taper = droop ? 1 - 0.62 * Math.max(0, dir[1]) : 1
    const c: P3 = [dir[0] * rx * k * taper, cy + dir[1] * ry * k, dir[2] * rx * k * taper]
    const sz = size * (0.75 + r() * 0.5)
    const yaw = r() * Math.PI * 2
    const pit = droop ? (r() - 0.5) * 0.5 : (r() - 0.5) * 2
    const U: P3 = [Math.cos(yaw) * sz, 0, Math.sin(yaw) * sz]
    const V: P3 = [-Math.sin(yaw) * Math.sin(pit) * sz, Math.cos(pit) * sz * (droop ? 1.4 : 1), Math.cos(yaw) * Math.sin(pit) * sz]
    const P = (u: number, v: number): P3 => [c[0] + U[0] * u + V[0] * v, c[1] + U[1] * u + V[1] * v, c[2] + U[2] * u + V[2] * v]
    const nrm: P3 = [dir[0], dir[1] * 0.8 + 0.45, dir[2]]
    s.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), [0, 0, 1, 0, 1, 1, 0, 1], [nrm, nrm, nrm, nrm], [0.4, 0.4, 0.7, 0.7])
  }
  return s.build()
}

/** Casuarina: a wispy tree built from several loose, drooping lobes rather than one cone. */
function casuarinaCrown() {
  const lobes: [number, number, number, number, number][] = [[0, 12.6, 0, 1.5, 2.6], [0.9, 10.2, 0.5, 1.9, 2.4], [-1.3, 8.900, -0.7, 2, 2.2], [1.5, 7.2, -1.2, 2.1, 2], [-1, 6.1, 1.600, 2.1, 1.900], [0.2, 4.6, -0.2, 2, 1.500]]
  const parts = lobes.map(([x, y, z, rx, ry], i) => canopy(0, rx, ry, 26, 1.05, 40 + i, 1).translate(x, y, z))
  return mergeGeometries(parts)!
}

function blob(seed: number) {
  const r = rng(seed)
  const parts = [0, 1, 2].map((i) => {
    const g = new IcosahedronGeometry(1, 1)
    const p = g.attributes.position as BufferAttribute
    const jitter = new Map<string, number>()
    for (let k = 0; k < p.count; k++) {
      const key = `${p.getX(k).toFixed(2)},${p.getY(k).toFixed(2)},${p.getZ(k).toFixed(2)}`
      if (!jitter.has(key)) jitter.set(key, 0.82 + r() * 0.36)
      const j = jitter.get(key)!
      p.setXYZ(k, p.getX(k) * j, p.getY(k) * j * 0.85, p.getZ(k) * j)
    }
    g.translate(i === 0 ? 0 : (r() - 0.5) * 1.300, i === 0 ? 0.3 : -0.1 + r() * 0.3, i === 0 ? 0 : (r() - 0.5) * 1.3)
    g.deleteAttribute('uv')
    return g
  })
  const g = mergeGeometries(parts)!
  g.computeVertexNormals()
  // pull normals upward: rounded, soft canopy shading
  const n = g.attributes.normal as BufferAttribute, p = g.attributes.position as BufferAttribute
  const col = new Float32Array(p.count * 3)
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k) + n.getX(k), y = p.getY(k) + n.getY(k) + 0.5, z = p.getZ(k) + n.getZ(k)
    const l = Math.hypot(x, y, z)
    n.setXYZ(k, x / l, y / l, z / l)
    const v = 0.55 + 0.45 * Math.min(1, Math.max(0, (p.getY(k) + 0.6) / 1.6))
    col.set([v, v, v], k * 3)
  }
  g.setAttribute('color', new BufferAttribute(col, 3))
  return g
}

function leafMaterial(map: Texture, evidence: Evidence, hex = '#ffffff', wind = 0.16) {
  const m = new MeshStandardMaterial({ map, alphaTest: 0.36, side: DoubleSide, roughness: 0.75, color: new Color(hex) })
  return withEvidence(m, evidence, (s) => {
    s.uniforms.uTime = clock
    s.uniforms.uSunV = { value: atmo.sun }
    s.uniforms.uSunC = { value: atmo.sunColor }
    s.uniforms.uSunP = sunPowerU
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float sway;\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 iw = instanceMatrix[3].xyz;
          float ph = iw.x * .13 + iw.z * .17;
          float gust = sin(uTime * .9 + ph) * .6 + sin(uTime * 2.1 + ph * 2.3 + position.y) * .25 + .35;
          transformed.xz += vec2(-.8, .35) * gust * sway * ${wind.toFixed(3)};
          transformed.y -= abs(gust) * sway * ${(wind * 0.22).toFixed(3)};
        #endif`)
    // light passing through leaves
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunV, uSunC; uniform float uSunP;')
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(vNormal);`)
      .replace('#include <opaque_fragment>', `
        { vec3 sv = normalize((viewMatrix*vec4(uSunV,0.)).xyz); vec3 vd = normalize(vViewPosition);
          float back = pow(clamp(dot(-vd, sv)*.5+.5, 0., 1.), 3.);
          outgoingLight += diffuseColor.rgb*vec3(1.05,1.12,.5)*uSunC*uSunP*(.045 + .13*back); }
        #include <opaque_fragment>`)
  }, `leaf${wind}`)
}

function barkMaterial(hex: string, evidence: Evidence) {
  return withEvidence(new MeshStandardMaterial({ color: hex, roughness: 0.95 }), evidence)
}

export function plantLibrary() {
  const frond = tex.palmFrond(), fan = tex.fanLeaf(), leaf = tex.leafCluster(), needle = tex.needleSpray()
  return {
    coconut: { wood: trunk(8.4, 0.17, 0.11, 0.9), leaf: coconutCrown(8.4, 0.9, 17, 3.7, 3), bark: barkMaterial('#8a7b68', 1), foliage: leafMaterial(frond, 1, '#f4ffd8') },
    coconutTall: { wood: trunk(10.5, 0.19, 0.12, 1.9), leaf: coconutCrown(10.5, 1.9, 16, 4, 9), bark: barkMaterial('#857663', 2), foliage: leafMaterial(frond, 2, '#eef2dc') },
    fan: { wood: trunk(2.700, 0.17, 0.13, 0.05), leaf: fanCrown(2.75, 30, 5), bark: barkMaterial('#6f6252', 1), foliage: leafMaterial(fan, 1, '#f2f6e6', 0.07) },
    broad: { wood: trunk(2.8, 0.13, 0.07, 0.1), leaf: canopy(4.200, 2.1, 1.900, 74, 0.72, 11), bark: barkMaterial('#6d5d4a', 1), foliage: leafMaterial(leaf, 1, '#ffffff', 0.05) },
    casuarina: { wood: trunk(11, 0.26, 0.05, 0.5), leaf: casuarinaCrown(), bark: barkMaterial('#6a5c4d', 2), foliage: leafMaterial(needle, 2, '#eef6d6', 0.12) },
    shrub: { leaf: canopy(0.42, 0.72, 0.5, 20, 0.42, 31), foliage: leafMaterial(leaf, 1, '#e8f7c8', 0.02) },
    blob: { leaf: blob(77), foliage: withEvidence(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 2) },
  }
}

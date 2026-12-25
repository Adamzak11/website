import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from 'three'
import { rng } from '../lib/frame'

type Draw = (c: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void

export function paint(w: number, h: number, draw: Draw, opts: { srgb?: boolean; repeat?: [number, number]; seed?: number } = {}) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const c = cv.getContext('2d', { willReadFrequently: false })!
  draw(c, w, h, rng(opts.seed ?? 7))
  const t = new CanvasTexture(cv)
  t.colorSpace = opts.srgb === false ? NoColorSpace : SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1])
  t.anisotropy = 8
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  return t
}

const speckle = (c: CanvasRenderingContext2D, w: number, h: number, r: () => number, count: number, dark: string, light: string, size = 2) => {
  for (let i = 0; i < count; i++) {
    c.fillStyle = r() > 0.5 ? dark : light
    const s = 0.6 + r() * size
    c.fillRect(r() * w, r() * h, s, s)
  }
}

/** Ground and surface textures. Repeat values are in cycles per metre because UVs are stored in metres. */
export const tex = {
  timber: () =>
    paint(512, 512, (c, w, h, r) => {
      const rows = 16
      for (let i = 0; i < rows; i++) {
        const y = (i * h) / rows
        let x = -r() * 200
        while (x < w) {
          const len = 150 + r() * 220
          const l = 45 + r() * 8
          c.fillStyle = `hsl(${9 + r() * 7} ${32 + r() * 9}% ${l}%)`
          c.fillRect(x, y, len, h / rows)
          c.fillStyle = 'rgba(40,14,10,.5)'
          c.fillRect(x + len - 2, y, 2, h / rows)
          x += len
        }
        c.fillStyle = 'rgba(20,6,4,.6)'
        c.fillRect(0, y, w, 2)
      }
      speckle(c, w, h, r, 2600, 'rgba(0,0,0,.12)', 'rgba(255,220,200,.08)', 5)
    }, { repeat: [0.42, 0.42] }),
  paving: () =>
    paint(512, 512, (c, w, h, r) => {
      c.fillStyle = '#c08a72'
      c.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 32) {
        const off = (y / 32) % 2 ? 32 : 0
        for (let x = -32; x < w; x += 64) {
          c.fillStyle = `hsl(${14 + r() * 9} ${30 + r() * 14}% ${55 + r() * 11}%)`
          c.fillRect(x + off + 1, y + 1, 62, 30)
        }
      }
      speckle(c, w, h, r, 5000, 'rgba(70,30,20,.16)', 'rgba(255,235,220,.15)', 3)
    }, { repeat: [0.4, 0.4] }),
  stone: () =>
    paint(512, 512, (c, w, h, r) => {
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        c.fillStyle = `hsl(28 ${8 + r() * 5}% ${80 + r() * 5}%)`
        c.fillRect((x * w) / 4, (y * h) / 4, w / 4, h / 4)
      }
      speckle(c, w, h, r, 5000, 'rgba(120,110,100,.16)', 'rgba(255,255,255,.2)', 2)
      c.strokeStyle = 'rgba(110,100,95,.55)'
      c.lineWidth = 2
      for (let i = 0; i <= 4; i++) {
        c.beginPath(); c.moveTo((i * w) / 4, 0); c.lineTo((i * w) / 4, h); c.moveTo(0, (i * h) / 4); c.lineTo(w, (i * h) / 4); c.stroke()
      }
    }, { repeat: [0.35, 0.35] }),
  concrete: () =>
    paint(256, 256, (c, w, h, r) => {
      c.fillStyle = '#c9c6bf'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, r, 5000, 'rgba(90,90,85,.13)', 'rgba(255,255,255,.14)', 3)
    }, { repeat: [0.3, 0.3] }),
  turf: () =>
    paint(256, 256, (c, w, h, r) => {
      c.fillStyle = '#4b9a2c'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, r, 14000, 'rgba(18,70,10,.28)', 'rgba(150,220,90,.2)', 2.500)
    }, { repeat: [0.5, 0.5] }),
  lawn: () =>
    paint(512, 512, (c, w, h, r) => {
      c.fillStyle = '#7d8a3c'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 90; i++) {
        c.fillStyle = r() > 0.5 ? 'rgba(110,130,50,.18)' : 'rgba(150,140,80,.16)'
        c.beginPath(); c.arc(r() * w, r() * h, 20 + r() * 50, 0, 7); c.fill()
      }
      speckle(c, w, h, r, 22000, 'rgba(50,70,16,.25)', 'rgba(200,205,120,.17)', 2.500)
    }, { repeat: [0.14, 0.14] }),
  asphalt: () =>
    paint(512, 512, (c, w, h, r) => {
      c.fillStyle = '#4a4d50'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 40; i++) {
        c.fillStyle = r() > 0.5 ? 'rgba(30,32,35,.13)' : 'rgba(120,122,125,.1)'
        c.beginPath(); c.arc(r() * w, r() * h, 20 + r() * 70, 0, 7); c.fill()
      }
      speckle(c, w, h, r, 16000, 'rgba(10,10,12,.3)', 'rgba(190,190,190,.15)', 2)
    }, { repeat: [0.12, 0.12] }),
  roof: () =>
    paint(128, 128, (c, w, h) => {
      c.fillStyle = '#ffffff'
      c.fillRect(0, 0, w, h)
      for (let x = 0; x < w; x += 32) {
        const g = c.createLinearGradient(x, 0, x + 10, 0)
        g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(0.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)')
        c.fillStyle = g
        c.fillRect(x, 0, 10, h)
      }
    }, { repeat: [0.5, 0.5] }),
  gravel: () =>
    paint(256, 256, (c, w, h, r) => {
      c.fillStyle = '#b7a895'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, r, 9000, 'rgba(90,75,60,.2)', 'rgba(240,230,215,.2)', 4)
    }, { repeat: [0.2, 0.2] }),
  /** Vertical bar balustrade, one tile per metre. */
  bars: () =>
    paint(256, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      for (let i = 0; i < 9; i++) c.fillRect(((i + 0.3) * w) / 9, 0, w / 24, h)
    }),
  fence: () =>
    paint(256, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      for (let i = 0; i < 8; i++) c.fillRect(((i + 0.4) * w) / 8, 0, 7, h)
      c.fillRect(0, 4, w, 9)
      c.fillRect(0, h - 16, w, 9)
    }),
  mesh: () =>
    paint(128, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.strokeStyle = '#fff'
      c.lineWidth = 3
      for (let i = -8; i < 16; i++) {
        c.beginPath(); c.moveTo((i * w) / 8, 0); c.lineTo((i * w) / 8 + h, h); c.moveTo((i * w) / 8 + h, 0); c.lineTo((i * w) / 8, h); c.stroke()
      }
    }, { repeat: [0.8, 0.8] }),
  /** Generic window grid for neighbouring buildings: one bay 4 m wide, one floor 3.2 m high. */
  windows: () =>
    paint(256, 256, (c, w, h) => {
      c.fillStyle = '#ffffff'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#c9ced3'
      c.fillRect(0, h - 18, w, 18)
      c.fillStyle = '#34414d'
      c.fillRect(34, 66, 112, 136)
      c.fillStyle = '#5d7282'
      c.fillRect(40, 72, 47, 124)
      c.fillRect(93, 72, 47, 124)
      c.fillStyle = '#34414d'
      c.fillRect(182, 96, 44, 80)
      c.fillStyle = 'rgba(180,215,225,.8)'
      c.fillRect(28, 150, 124, 60)
    }, { repeat: [0.25, 1 / 3.2] }),
  /* ------------------------------------------------ foliage cards */
  palmFrond: () =>
    paint(512, 256, (c, w, h, r) => {
      c.clearRect(0, 0, w, h)
      for (const side of [-1, 1]) {
        for (let i = 0; i < 74; i++) {
          const t = i / 74
          const x = 14 + t * (w - 40)
          const len = (h * 0.49) * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.92)) ** 0.7
          const lx = x + 34 + 46 * t + r() * 10
          const ly = h / 2 + side * len * (0.86 + r() * 0.14)
          c.strokeStyle = `hsl(${76 + r() * 22} ${44 + r() * 16}% ${24 + r() * 17}%)`
          c.lineWidth = 5.500 - t * 2.500
          c.beginPath(); c.moveTo(x, h / 2); c.quadraticCurveTo(x + 22, h / 2 + side * len * 0.45, lx, ly); c.stroke()
        }
      }
      c.strokeStyle = '#8f9a4b'
      c.lineWidth = 5
      c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w - 24, h / 2); c.stroke()
    }),
  fanLeaf: () =>
    paint(256, 256, (c, w, h, r) => {
      c.clearRect(0, 0, w, h)
      const n = 34
      for (let i = 0; i < n; i++) {
        const a = -2.35 + (4.7 * i) / (n - 1)
        const len = 112 * (0.86 + r() * 0.14)
        const ox = w / 2, oy = h * 0.56
        const tx = ox + Math.sin(a) * len, ty = oy - Math.cos(a) * len
        c.fillStyle = `hsl(${72 + r() * 20} ${46 + r() * 14}% ${28 + r() * 16}%)`
        c.beginPath()
        c.moveTo(ox, oy)
        const m = 0.6
        c.lineTo(ox + Math.sin(a - 0.085) * len * m, oy - Math.cos(a - 0.085) * len * m)
        c.lineTo(tx, ty)
        c.lineTo(ox + Math.sin(a + 0.085) * len * m, oy - Math.cos(a + 0.085) * len * m)
        c.fill()
      }
    }),
  leafCluster: () =>
    paint(256, 256, (c, w, h, r) => {
      c.clearRect(0, 0, w, h)
      for (let i = 0; i < 190; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 104
        const x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d
        c.save(); c.translate(x, y); c.rotate(r() * 7)
        c.fillStyle = `hsl(${86 + r() * 26} ${36 + r() * 18}% ${20 + r() * 22}%)`
        c.beginPath(); c.ellipse(0, 0, 15, 6.500, 0, 0, 7); c.fill(); c.restore()
      }
    }),
  needleSpray: () =>
    paint(256, 256, (c, w, h, r) => {
      c.clearRect(0, 0, w, h)
      for (let i = 0; i < 120; i++) {
        const x0 = w * (0.14 + r() * 0.72), y0 = h * (0.03 + r() * 0.52)
        c.strokeStyle = `hsl(${78 + r() * 26} ${22 + r() * 14}% ${26 + r() * 20}%)`
        c.lineWidth = 1.3 + r() * 1.5
        c.beginPath(); c.moveTo(x0, y0)
        c.quadraticCurveTo(x0 + (r() - 0.5) * 46, y0 + 46, x0 + (r() - 0.5) * 84, y0 + 58 + r() * 66); c.stroke()
      }
    }),
  sign: (text: string, fg = '#5b6470') =>
    paint(512, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.strokeStyle = fg
      c.lineWidth = 9
      c.beginPath(); c.arc(w / 2, 84, 60, 0, 7); c.stroke()
      c.lineWidth = 4
      c.beginPath(); c.arc(w / 2, 84, 42, 0, 7); c.stroke()
      c.fillStyle = fg
      c.font = '700 58px Sora Variable, Arial, sans-serif'
      c.textAlign = 'center'
      try { (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '10px' } catch { /* optional */ }
      c.fillText(text, w / 2 + 5, 220)
    }),
}

export function disposeAll(list: Texture[]) {
  list.forEach((t) => t.dispose())
}

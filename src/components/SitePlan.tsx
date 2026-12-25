import { useState } from 'react'
import * as site from '../data/site'
import { coastE, geo } from '../data/geo'
import { AXIS_N, type EN } from '../lib/frame'
import { openHotspot } from '../lib/markers'
import { openExplorer } from '../lib/nav'
import { HOTSPOT_BY_ID } from '../data/hotspots'

const SOUTH: EN[] = [[5.5, 15.7], [5.9, -18.2], [57.7, -17.7], [58, -44.6], [-1.6, -45.2], [-1.6, -31.3], [-14.4, -26.8], [-14.4, 4.2], [-12.7, 15.5]]
const NORTH: EN[] = SOUTH.map(([e, n]) => [e, 2 * AXIS_N - n])
const PODIUM: EN[] = [[-60, 64], [-14.5, 64], [-14.4, -55], [29.3, -55], [29.3, -77], [-60, -77]]
const V = { e0: -128, e1: 196, n0: -128, n1: 138 }
const d = (p: readonly EN[], close = true) => p.map(([e, n], i) => `${i ? 'L' : 'M'}${(e - V.e0).toFixed(1)} ${(V.n1 - n).toFixed(1)}`).join('') + (close ? 'Z' : '')
const coast = (off: number) => { const p: EN[] = []; for (let n = V.n0 - 10; n <= V.n1 + 10; n += 8) p.push([coastE(n) + off, n]); return p }
const near = (p: readonly EN[]) => p.some(([e, n]) => e > V.e0 - 60 && e < V.e1 && n > V.n0 - 60 && n < V.n1 + 60)

const AREAS: { id: string; shapes: EN[][]; fill: string; at: EN; label: string }[] = [
  { id: 'podium', shapes: [PODIUM], fill: '#3c5f78', at: [-38, -8], label: 'Podium' },
  { id: 'north', shapes: [NORTH], fill: '#f4f8fa', at: [22, 79], label: 'North block' },
  { id: 'south', shapes: [SOUTH], fill: '#f4f8fa', at: [22, -31], label: 'South block' },
  { id: 'lap', shapes: [site.LAP_POOL], fill: '#22a6cf', at: [46, -2.7], label: 'Lap pool' },
  { id: 'aqua', shapes: [site.AQUA_POOL], fill: '#5fd9d2', at: [47, 12.3], label: 'Lounge pool' },
  { id: 'infinity', shapes: [site.LEISURE_POOL], fill: '#22a6cf', at: [58, 26.5], label: 'Infinity pool' },
  { id: 'portal', shapes: [[[-14.4, 15.8], [16.6, 15.8], [16.6, 32.8], [-14.4, 32.8]]], fill: '#b9ccd8', at: [1, 24.3], label: 'Lobby' },
  { id: 'play', shapes: [[[62, 45], [77, 45], [75, 88], [67, 88], [67.5, 58]]], fill: '#f28d4c', at: [71, 70], label: 'Play' },
  { id: 'tennis', shapes: [site.TENNIS], fill: '#2f8f68', at: [67.4, -73], label: 'Tennis' },
]

/** Interactive plan drawn from the same coordinates as the 3D model. */
export function SitePlan() {
  const [hot, setHot] = useState<string | null>(null)
  const go = (id: string) => { openExplorer(HOTSPOT_BY_ID[id].view, id); openHotspot(id, false) }
  return (
    <svg viewBox={`0 0 ${V.e1 - V.e0} ${V.n1 - V.n0}`} className="block h-auto w-full" role="group" aria-label="Site plan. Choose an area to open it in 3D.">
      <rect width="100%" height="100%" fill="#0a2c43" />
      <path d={`${d(coast(-79), false)}L${V.e1 - V.e0 + 5} -10L${V.e1 - V.e0 + 5} ${V.n1 - V.n0 + 10}Z`} fill="#c9b68c" opacity=".82" />
      <path d={`${d(coast(-14), false)}L${V.e1 - V.e0 + 5} -10L${V.e1 - V.e0 + 5} ${V.n1 - V.n0 + 10}Z`} fill="#11688f" />
      <path d={d(coast(-14), false)} fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="1.2" />
      {geo.roads.filter((r) => near(r.pts)).map((r, i) => <path key={i} d={d(r.pts, false)} fill="none" stroke={r.kind === 'track' ? '#9c8a62' : '#5c7b8e'} strokeOpacity={r.kind === 'service' ? 0.45 : 0.85} strokeWidth={r.kind === 'track' ? 1.6 : r.w} strokeLinecap="round" strokeLinejoin="round" />)}
      {geo.buildings.filter((b) => near(b.pts)).map((b) => <path key={b.id} d={d(b.pts)} fill="#1d4a66" stroke="#4b7893" strokeWidth=".5" />)}
      <path d={d(site.LOT)} fill="#12496a" fillOpacity=".65" stroke="#2ee6d0" strokeWidth="1" strokeDasharray="3 2.4" />
      {site.TURF.map((t, i) => <path key={i} d={d(t)} fill="#3f8a4a" />)}
      <path d={d(site.LAWN)} fill="#6d9a45" /><path d={d(site.PAVING)} fill="#a06a58" opacity=".6" />
      {AREAS.map((a) => (
        <g key={a.id} role="button" tabIndex={0} aria-label={`${HOTSPOT_BY_ID[a.id].title}: open in 3D`} className="cursor-pointer outline-none"
          onClick={() => go(a.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(a.id) } }}
          onPointerEnter={() => setHot(a.id)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(a.id)} onBlur={() => setHot(null)}>
          {a.shapes.map((s, i) => <path key={i} d={d(s)} fill={a.fill} stroke={hot === a.id ? '#2ee6d0' : '#042033'} strokeWidth={hot === a.id ? 2.200 : 0.7} />)}
        </g>
      ))}
      <g pointerEvents="none" fontFamily="var(--font-sans)" fontWeight="700" textAnchor="middle">
        {AREAS.filter((a) => ['north', 'south', 'podium', 'portal'].includes(a.id) || hot === a.id).map((a) => {
          const [x, y] = [a.at[0] - V.e0, V.n1 - a.at[1]]
          const dark = ['north', 'south', 'portal'].includes(a.id)
          const pop = hot === a.id && !['north', 'south', 'podium', 'portal'].includes(a.id)
          return <text key={a.id} x={x} y={y + 2} fontSize="6.4" fill={dark ? '#062239' : '#fff'} stroke={pop ? '#042033' : 'none'} strokeWidth="2.4" paintOrder="stroke">{a.label}</text>
        })}
        <text x={V.e1 - V.e0 - 27} y={120} fontSize="8" fill="#d9f3fb" transform={`rotate(90 ${V.e1 - V.e0 - 27} 120)`}>South China Sea</text>
        <text x={-102 - V.e0 + 9} y={118} fontSize="6.6" fill="#d9f3fb" transform={`rotate(-90 ${-102 - V.e0 + 9} 118)`}>Jalan Beserah</text>
        <text x={108 - V.e0} y={64} fontSize="6.6" fill="#4d3d1c" transform={`rotate(90 ${108 - V.e0} 64)`}>Balok Beach</text>
      </g>
      <g transform="translate(16 18)" fill="#fff"><path d="M0 -11L5 5L0 1.5L-5 5Z" /><text y="14" fontSize="7" fontWeight="700" textAnchor="middle">N</text></g>
      <g transform={`translate(12 ${V.n1 - V.n0 - 9})`} stroke="#fff" strokeWidth="1"><path d="M0 -2v4M0 0h50M50 -2v4" fill="none" /><text x="54" y="2.200" fontSize="6.4" fill="#fff" stroke="none" fontWeight="600">50 m</text></g>
    </svg>
  )
}

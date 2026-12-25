import type { EYN } from '../lib/frame'
import type { TimeOfDay } from '../store'

export interface View { id: string; label: string; note: string; pos: EYN; target: EYN; fov?: number; time?: TimeOfDay }

const list: View[] = [
  { id: 'hero', label: 'Sea approach', note: 'From over the shallows, looking west', pos: [212, 46, 92], target: [22, 20, 20], fov: 40 },
  { id: 'aerialSea', label: 'Sea aerial', note: 'Matches the drone view in Architecture Malaysia', pos: [150, 48, 24.3], target: [44, 17.5, 24.3], fov: 56 },
  { id: 'aerialWest', label: 'Road aerial', note: 'Podium, both legs and the open horizon', pos: [-196, 92, 6], target: [-8, 12, 14], fov: 40 },
  { id: 'nadir', label: 'Plan view', note: 'Straight down over the courtyard', pos: [41, 128, 24.3], target: [40.6, 0, 24.3], fov: 48 },
  { id: 'courtyard', label: 'Courtyard', note: 'Across the infinity edge to the portal lobby', pos: [92, 11, 27], target: [20, 9.500, 24], fov: 50 },
  { id: 'lapPool', label: 'Lap pool', note: 'Three-lane pool with the timber deck', pos: [71, 9, -7], target: [30, 2, 6], fov: 48 },
  { id: 'aqua', label: 'Lounge pool', note: 'Shallow pool with submerged seats', pos: [70.5, 5.5, 14.5], target: [30, 1.500, 10], fov: 50 },
  { id: 'infinity', label: 'Infinity edge', note: 'Sunken patio and the curved weir', pos: [50, 11, 31], target: [76, 0, 21], fov: 52 },
  { id: 'patio', label: 'Sunken patio', note: 'Circular seating set inside the pool', pos: [57, 4.600, 18.4], target: [67.5, 0.6, 27], fov: 50 },
  { id: 'portal', label: 'Portal lobby', note: 'The rectangular box joining both blocks', pos: [47, 4.2, 26.5], target: [10, 6.5, 24.6], fov: 48 },
  { id: 'hacksaw', label: 'Sawtooth balconies', note: 'Every slab edge turns towards the sea', pos: [54, 24, 34], target: [28, 27, 68], fov: 42 },
  { id: 'stripe', label: 'Colour stripes', note: 'Three orange storeys, one grey, repeated', pos: [52, 22, 10], target: [6, 27, -2], fov: 40 },
  { id: 'corner', label: 'Lift-lobby corner', note: 'Chamfered lobby between leg and wing', pos: [36, 30, 12], target: [8, 27, -19], fov: 40 },
  { id: 'podium', label: 'Podium', note: 'Four-level car park and shopfronts', pos: [-128, 20, -48], target: [-52, 9, 4], fov: 42 },
  { id: 'arrival', label: 'Arrival', note: 'Porte-cochere and guard house', pos: [-77.5, 8.5, 68], target: [-26, 8, 79], fov: 50 },
  { id: 'playground', label: 'Play garden', note: 'Net pyramid, turf mounds and soft surfacing', pos: [49, 15, 57], target: [74, 0, 62], fov: 52 },
  { id: 'lawn', label: 'Event lawn', note: 'Open lawn below the north block', pos: [70, 10, 50], target: [30, 3, 62], fov: 50 },
  { id: 'tennis', label: 'Tennis court', note: 'South-east corner of the lot', pos: [96, 20, -104], target: [66, 0, -72], fov: 46 },
  { id: 'bbq', label: 'Garden pavilion', note: 'Shaded pavilion by the play garden', pos: [63, 6, 38], target: [51.500, 1.5, 48], fov: 50 },
  { id: 'beach', label: 'Balok Beach', note: 'Standing on the sand, facing the property', pos: [146, 4.500, -14], target: [44, 17, 26], fov: 46 },
  { id: 'coast', label: 'Coastline', note: 'North along Balok Beach', pos: [120, 34, -120], target: [150, -2, 120], fov: 46 },
  { id: 'shore', label: 'Shoreline', note: 'Out to the South China Sea', pos: [104, 6, 20], target: [260, -4, 60], fov: 52 },
  { id: 'swiss', label: 'Swiss-Garden Residences', note: 'Neighbour to the north', pos: [122, 54, 236], target: [6, 6, 158], fov: 44 },
  { id: 'river', label: 'Sungai Karang', note: 'River mouth to the south', pos: [96, 88, -388], target: [-20, 0, -190], fov: 46 },
  { id: 'road', label: 'Jalan Beserah', note: 'Frontage road linking to Kuantan', pos: [-172, 34, -122], target: [-70, 4, 20], fov: 46 },
  { id: 'context', label: 'Wider context', note: 'Property, village and coast', pos: [250, 210, -210], target: [-10, 0, 40], fov: 44 },
  /* outlooks from the apartments: eye positions on balconies of the reconstructed facades */
  { id: 'outSeaPool', label: 'Sea and pool outlook', note: 'Balcony, courtyard wing, level 8', pos: [33, 27.500, -17.4], target: [90, 6, 50], fov: 62 },
  { id: 'outSea', label: 'Sea outlook', note: 'Sea-end balcony, level 9', pos: [58.6, 27.600, -30], target: [210, -6, -8], fov: 60 },
  { id: 'outGarden', label: 'Garden and hill outlook', note: 'Road-side balcony, level 8', pos: [-16.5, 27.6, 56], target: [-240, 2, 70], fov: 60 },
  { id: 'outFamily', label: 'Family suite outlook', note: 'Courtyard leg, level 6', pos: [8.300, 21.5, -8], target: [110, -4, 30], fov: 62 },
  { id: 'outPenthouse', label: 'Penthouse outlook', note: 'Top level, sea end', pos: [58.8, 46.600, 82], target: [220, 0, 40], fov: 62 },
  /* photo match: operator photograph 6826fbb5e7ac8b20 */
  { id: 'match1', label: 'Photo match A', note: 'Aligned to the operator’s north-east courtyard photograph', pos: [19.500, 17.800, -18.200], target: [56, 9.6, 40], fov: 62, time: 'day' },
  { id: 'match2', label: 'Photo match B', note: 'Aligned to the operator’s photograph of the pools from the lobby axis', pos: [11.5, 25.500, 8.300], target: [58, 1.500, 14], fov: 58, time: 'day' },
]

export const VIEWS: Record<string, View> = Object.fromEntries(list.map((v) => [v.id, v]))
/** Viewpoints offered as buttons in the explorer. */
export const EXPLORER_VIEWS = ['aerialSea', 'aerialWest', 'nadir', 'courtyard', 'beach', 'hacksaw', 'portal', 'arrival']
/** Still renders available for the no-WebGL fallback and the gallery. */
export const RENDERED = ['hero', 'aerialSea', 'aerialWest', 'nadir', 'courtyard', 'lapPool', 'infinity', 'portal', 'hacksaw', 'stripe', 'podium', 'arrival', 'playground', 'tennis', 'beach', 'coast', 'swiss', 'context', 'match1', 'match2']
export const renderSrc = (id: string) => `${import.meta.env.BASE_URL}renders/${id}.webp`

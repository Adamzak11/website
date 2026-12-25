import type { EYN } from '../lib/frame'

export type Grade = 'verified' | 'derived' | 'approximate'
export interface Hotspot {
  id: string
  title: string
  kicker: string
  body: string
  facts: [string, string][]
  grade: Grade
  basis: string
  at: EYN
  view: string
  photo?: string
}

const IMG = 'https://timurbayseafrontresidence.net/img/'

/**
 * Click targets in the 3D scene. Blocks are named by compass position because the reference documents
 * do not publish official block names.
 */
export const HOTSPOTS: Hotspot[] = [
  {
    id: 'north', title: 'North block', kicker: 'Residential', at: [28, 51, 78], view: 'hacksaw',
    body: 'One of two mirrored L-shaped blocks. The long wing runs towards the sea and carries sawtooth balconies, so apartments without a frontal view still look out to the water.',
    facts: [['Storeys', '15'], ['Footprint', 'about 72 × 61 m, L-shaped'], ['Architect', 'Akipraktis Architect']],
    grade: 'verified', basis: 'OSM footprint, aerial imagery, Architecture Malaysia 34-3', photo: `${IMG}6826fbb5e7ac8b20.webp`,
  },
  {
    id: 'south', title: 'South block', kicker: 'Residential', at: [28, 51, -32], view: 'stripe',
    body: 'The mirror of the north block. Its leg faces the courtyard with the orange and grey stripe pattern that breaks up the white façade.',
    facts: [['Storeys', '15'], ['Stripe rhythm', '3 orange, 1 grey'], ['Completed', '2019']],
    grade: 'verified', basis: 'OSM footprint, aerial imagery, operator photographs', photo: `${IMG}bc0c8af069046cc1.webp`,
  },
  {
    id: 'portal', title: 'Portal lobby', kicker: 'Arrival', at: [16.6, 9.4, 24.8], view: 'portal',
    body: 'A rectangular white box connects both blocks and frames the sea on arrival. The architects describe it as a view in cinematic aspect ratio.',
    facts: [['Opening', 'about 16.9 m wide'], ['Upper level', 'Glazed screen'], ['Forecourt', 'Raised stone plaza']],
    grade: 'verified', basis: 'Plan from drone image; height scaled from photographs',
  },
  {
    id: 'lap', title: 'Lap pool', kicker: 'Water', at: [46, 1.2, -5], view: 'lapPool',
    body: 'The largest straight pool on site. Palms in square planters stand along its northern shelf, with sun loungers set in the shallow water between them.',
    facts: [['Water length', 'about 38.8 m'], ['Width', 'about 11.8 m with shelf'], ['Lanes marked', '3 lines']],
    grade: 'verified', basis: 'Traced from the rectified nadir drone photograph', photo: `${IMG}db3d10211fabe50f.webp`,
  },
  {
    id: 'aqua', title: 'Lounge pool', kicker: 'Water', at: [58, 1.2, 12.4], view: 'aqua',
    body: 'A long, shallow turquoise pool with eight submerged lounge seats, separated from the lap pool by the timber deck.',
    facts: [['Length', 'about 36.5 m'], ['Width', 'about 4.2 m'], ['Seats', '8']],
    grade: 'verified', basis: 'Traced from the rectified nadir drone photograph', photo: `${IMG}b02e3899453826f7.webp`,
  },
  {
    id: 'infinity', title: 'Infinity-edge pool', kicker: 'Water', at: [73, 1.2, 14], view: 'infinity',
    body: 'The free-form leisure pool meets the beach at a curved white weir. Water sits about a storey-half above the sand deck below, so the edge lines up with the sea.',
    facts: [['Weir length', 'about 42 m'], ['Inner basin', 'Lighter shallow pool'], ['Catch deck', 'Below the weir']],
    grade: 'verified', basis: 'Drone plan and sea-side elevation; level change is approximate', photo: `${IMG}79787de94759d39c.webp`,
  },
  {
    id: 'patio', title: 'Sunken patio', kicker: 'Water', at: [66.4, 1.6, 26.4], view: 'patio',
    body: 'A ring of seating set inside the leisure pool and reached by a short timber bridge.',
    facts: [['Diameter', 'about 6 m'], ['Access', 'Timber bridge from the south']],
    grade: 'verified', basis: 'Drone plan; Architecture Malaysia photograph, p. 166',
  },
  {
    id: 'play', title: 'Play garden', kicker: 'Family', at: [71.2, 6.4, 52.6], view: 'playground',
    body: 'A rope pyramid on blue safety surfacing, turf mounds with a slide, and further play pieces continuing north along the beach fence.',
    facts: [['Zones', '3 along the fence'], ['Surface', 'Coloured rubber'], ['Feature', 'Rope pyramid']],
    grade: 'verified', basis: 'Drone plan and operator photographs; equipment simplified', photo: `${IMG}8f834f2e682cf18c.webp`,
  },
  {
    id: 'tennis', title: 'Tennis court', kicker: 'Active', at: [67.4, 4, -73], view: 'tennis',
    body: 'A fenced hard court in the south-east corner of the lot, next to the beach trees.',
    facts: [['Enclosure', '17.4 × 31.4 m'], ['Position', 'South-east corner']],
    grade: 'verified', basis: 'OSM way 1585374171 and aerial imagery', photo: `${IMG}48b7082bc32a1662.webp`,
  },
  {
    id: 'podium', title: 'Podium car park', kicker: 'Services', at: [-46, 18, -10], view: 'podium',
    body: 'Four levels run the full road frontage, with shops at ground level and open parking decks above behind a white grid.',
    facts: [['Levels', '4'], ['Frontage', '141 m'], ['Ground level', 'Shops']],
    grade: 'verified', basis: 'OSM way 1585374170 and the west drone photograph',
  },
  {
    id: 'arrival', title: 'Entrance', kicker: 'Arrival', at: [-20, 8.400, 82], view: 'arrival',
    body: 'Cars arrive from the frontage road through a guard house to the covered drop-off beside the north block.',
    facts: [['Access', 'Off Jalan Beserah'], ['Security', 'Guard house and barriers']],
    grade: 'derived', basis: 'Aerial imagery and the west drone photograph',
  },
  {
    id: 'beach', title: 'Balok Beach', kicker: 'Sea', at: [124, 1.500, 14], view: 'beach',
    body: 'Pale dry sand gives way to a broad, flat foreshore that is exposed at low tide. The property opens directly onto it, facing the South China Sea.',
    facts: [['Orientation', 'East, sunrise side'], ['Sea', 'South China Sea'], ['Tide shown', 'Mid tide (illustrative)']],
    grade: 'approximate', basis: 'OSM coastline and photographs; beach levels are not surveyed', photo: `${IMG}158ec565d4238b5b.webp`,
  },
  {
    id: 'swiss', title: 'Swiss-Garden Residences', kicker: 'Neighbour', at: [2, 30, 170], view: 'swiss',
    body: 'The earlier phase next door, with its own L-shaped blocks, villas and pools.',
    facts: [['Position', 'North of TimurBay'], ['Outline', 'From map data'], ['Height', 'Read from photographs']],
    grade: 'derived', basis: 'OSM footprints; storeys counted from the west drone photograph',
  },
]
export const HOTSPOT_BY_ID = Object.fromEntries(HOTSPOTS.map((h) => [h.id, h]))

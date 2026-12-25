import type { Grade } from './hotspots'

const IMG = 'https://timurbayseafrontresidence.net/img/'
export const photo = (id: string) => `${IMG}${id}.webp`
export const PHOTO_PAGE = 'https://timurbayseafrontresidence.net/photos/'
export const PHOTO_CREDIT = 'timurbayseafrontresidence.net'

/* ------------------------------------------------------------------ architecture */
export interface Feature { id: string; title: string; body: string; fact: string; view: string; grade: Grade; basis: string }
export const FEATURES: Feature[] = [
  {
    id: 'twin', title: 'Two L-shaped blocks, one courtyard', view: 'aerialSea', grade: 'verified',
    body: 'The blocks mirror each other across a central axis and open towards the sea. Together they form a C, so the pools sit in a sheltered court and most apartments face the water.',
    fact: '85% of units face the shore, according to the BCI project record', basis: 'Footprints from OpenStreetMap, checked against aerial and drone images',
  },
  {
    id: 'hacksaw', title: 'Sawtooth balconies', view: 'hacksaw', grade: 'verified',
    body: 'Units along the long wings look sideways to the sea. Each balcony is cut at an angle, so the slab edges step like a saw blade and turn the view towards the water.',
    fact: 'The architects call them hacksaw balconies', basis: 'Architecture Malaysia 34-3; angle measured from photographs',
  },
  {
    id: 'stripe', title: 'Orange and grey stripes', view: 'stripe', grade: 'verified',
    body: 'Painted bands break the white façade into vertical strips. Orange runs for three storeys, a grey band interrupts it, and the pattern repeats to the roof.',
    fact: 'Three orange storeys, then one grey', basis: 'Counted from drone and operator photographs',
  },
  {
    id: 'portal', title: 'The portal lobby', view: 'portal', grade: 'verified',
    body: 'A rectangular white box joins the two blocks at ground level. Arriving guests look straight through it, across the courtyard, to the horizon.',
    fact: 'Opening is about 16.9 m wide', basis: 'Plan from drone image; height scaled from photographs',
  },
  {
    id: 'corner', title: 'Lift lobbies with a sea view', view: 'corner', grade: 'derived',
    body: 'Where leg and wing meet, the corner is chamfered. Each floor’s lift lobby sits here with a window onto the courtyard and the sea beyond.',
    fact: 'One window per storey, 15 storeys', basis: 'Architecture Malaysia 34-3; chamfer traced from drone image',
  },
  {
    id: 'podium', title: 'The podium', view: 'podium', grade: 'verified',
    body: 'Parking is lifted off the ground and set along the road, which keeps cars out of the courtyard. Shops occupy the ground level behind a white structural grid.',
    fact: 'Four levels along 141 m of frontage', basis: 'OpenStreetMap footprint and west drone photograph',
  },
]

/* ------------------------------------------------------------------ facilities */
export type FacilityGroup = 'Water' | 'Active' | 'Family' | 'Services'
export interface Facility { id: string; name: string; group: FacilityGroup; text: string; view?: string; hotspot?: string; photo?: string; status: Grade | 'indoor' | 'unlocated' }
export const FACILITIES: Facility[] = [
  { id: 'lap', name: 'Lap pool', group: 'Water', text: 'About 38.8 m of water with three marked lines, sun loungers in the shallows and palms in planters along one side.', view: 'lapPool', hotspot: 'lap', photo: photo('db3d10211fabe50f'), status: 'verified' },
  { id: 'aqua', name: 'Lounge pool', group: 'Water', text: 'A long turquoise strip with eight submerged seats and small fountains.', view: 'aqua', hotspot: 'aqua', photo: photo('bc0c8af069046cc1'), status: 'verified' },
  { id: 'infinity', name: 'Infinity-edge pool', group: 'Water', text: 'Free-form leisure pool that ends in a curved weir facing the beach.', view: 'infinity', hotspot: 'infinity', photo: photo('b02e3899453826f7'), status: 'verified' },
  { id: 'patio', name: 'Sunken patio', group: 'Water', text: 'A round seating area set inside the pool, reached by a short timber bridge.', view: 'patio', hotspot: 'patio', status: 'verified' },
  { id: 'tennis', name: 'Tennis court', group: 'Active', text: 'Fenced hard court in the south-east corner of the site.', view: 'tennis', hotspot: 'tennis', photo: photo('48b7082bc32a1662'), status: 'verified' },
  { id: 'gym', name: 'Gymnasium and sauna', group: 'Active', text: 'Listed by the property and the operator. Free to use for staying guests, according to the operator.', status: 'indoor' },
  { id: 'games', name: 'Games and billiard room', group: 'Active', text: 'Indoor games room with billiard tables, shown in the operator’s photographs.', photo: photo('2a58c0008dc9dd04'), status: 'indoor' },
  { id: 'courts', name: 'Badminton, squash and basketball', group: 'Active', text: 'Named in property listings. We found no plan showing where these are, so they are not placed in the model.', status: 'unlocated' },
  { id: 'play', name: 'Play garden', group: 'Family', text: 'Rope pyramid, turf mounds and a slide on coloured safety surfacing along the beach fence.', view: 'playground', hotspot: 'play', photo: photo('8f834f2e682cf18c'), status: 'verified' },
  { id: 'lawn', name: 'Garden lawn', group: 'Family', text: 'A long open lawn below the north block, beside the palm garden.', view: 'lawn', status: 'verified' },
  { id: 'bbq', name: 'Garden pavilion', group: 'Family', text: 'Roofed shelter between the pools and the play garden. The property also lists a barbecue area and gazebo, but not which structure is which.', view: 'bbq', status: 'derived' },
  { id: 'beach', name: 'Beach access', group: 'Family', text: 'The seaward fence line opens to Balok Beach.', view: 'beach', hotspot: 'beach', photo: photo('158ec565d4238b5b'), status: 'approximate' },
  { id: 'podium', name: 'Covered parking and shops', group: 'Services', text: 'Four-level podium on the road side, with parking above the shops.', view: 'podium', hotspot: 'podium', status: 'verified' },
  { id: 'guard', name: 'Guard house and drop-off', group: 'Services', text: 'Controlled entrance and a covered drop-off next to the north block.', view: 'arrival', hotspot: 'portal', status: 'derived' },
  { id: 'surau', name: 'Surau', group: 'Services', text: 'Prayer room listed by the property.', status: 'indoor' },
  { id: 'meeting', name: 'Meeting room', group: 'Services', text: 'Seats up to 25, according to the operator.', photo: photo('0eb6b6c92cd4b466'), status: 'indoor' },
]

/* ------------------------------------------------------------------ accommodation */
export interface Room { id: string; name: string; size: number; guests: string; beds: string; outlook: string; view: string; photo: string }
export const ROOMS: Room[] = [
  { id: 'sea-pool', name: 'One-Bedroom Suite, Sea and Pool View', size: 50, guests: 'Up to 3', beds: '1 queen, 1 single', outlook: 'Courtyard pools with the sea beyond', view: 'outSeaPool', photo: photo('aee33162aa97dfd5') },
  { id: 'sea', name: 'One-Bedroom Suite, Sea View', size: 50, guests: 'Up to 3', beds: '1 queen, 1 single', outlook: 'Beach and open sea', view: 'outSea', photo: photo('3b249233cb08b1f7') },
  { id: 'premium', name: 'One-Bedroom Premium Suite, Sea and Pool View', size: 50, guests: 'Up to 5', beds: '2 queen, 1 single', outlook: 'Courtyard pools with the sea beyond', view: 'outSeaPool', photo: photo('009d650b435acfcb') },
  { id: 'family', name: 'Two-Bedroom Family Suite, Sea and Pool View', size: 63, guests: 'Up to 4', beds: '2 queen, 2 bathrooms', outlook: 'Down the length of the pools', view: 'outFamily', photo: photo('a00ac8fdd6afe3b1') },
  { id: 'penthouse', name: 'Two-Bedroom Penthouse, Sea View', size: 85, guests: 'Up to 4', beds: 'Two bedrooms', outlook: 'Top level, facing the horizon', view: 'outPenthouse', photo: photo('c4cace9a43258a9e') },
  { id: 'garden', name: 'One-Bedroom Suite, Garden View', size: 50, guests: 'Up to 3', beds: '1 queen, 1 single', outlook: 'Inland over the podium and village', view: 'outGarden', photo: photo('79787de94759d39c') },
  { id: 'junior', name: 'Junior Suite', size: 40, guests: 'Up to 3', beds: 'Ask the operator', outlook: 'Depends on the unit', view: 'courtyard', photo: photo('19855fec71006dad') },
]

/* ------------------------------------------------------------------ surroundings */
export const DISTANCES: { place: string; km: number }[] = [
  { place: 'Gebeng', km: 10 },
  { place: 'Kuantan airport', km: 25 },
  { place: 'Cherating', km: 30 },
  { place: 'Kerteh', km: 95 },
  { place: 'Kuala Lumpur', km: 260 },
]
export const COAST_VIEWS: { view: string; title: string; text: string }[] = [
  { view: 'coast', title: 'Balok Beach', text: 'Dry sand, a damp band and a wide wet foreshore. The coastline follows map data; levels and tide are illustrative.' },
  { view: 'shore', title: 'South China Sea', text: 'The site faces east, so the sun comes up over the water.' },
  { view: 'swiss', title: 'Swiss-Garden Residences', text: 'The neighbour to the north, extruded from mapped outlines.' },
  { view: 'river', title: 'Sungai Karang', text: 'The river and village to the south, with footprints from map data.' },
  { view: 'context', title: 'The wider setting', text: 'Road, village, woodland and coast in one frame.' },
]

/* ------------------------------------------------------------------ gallery */
export const PHOTOS: { id: string; alt: string }[] = [
  { id: 'b02e3899453826f7', alt: 'Courtyard pools and Balok Beach seen from an upper floor' },
  { id: '6826fbb5e7ac8b20', alt: 'North block, palm garden and lap pool' },
  { id: 'd4209c15571a4413', alt: 'Lap pool with in-pool loungers and a red composite deck' },
  { id: 'db3d10211fabe50f', alt: 'Lap pool with the portal lobby behind' },
  { id: 'bc0c8af069046cc1', alt: 'Lounge pool with fountains and the striped façade' },
  { id: '158ec565d4238b5b', alt: 'Balok Beach at the front of the property' },
  { id: '058594041d8ed090', alt: 'View along the coast from the residence' },
  { id: '8f834f2e682cf18c', alt: 'Rope pyramid in the play garden' },
  { id: 'bddbf0f154067700', alt: 'Turf mounds in the play garden' },
  { id: 'ce1fd499afb9a58d', alt: 'Apartment interior' },
  { id: 'd6d5c1dfd7c77d30', alt: 'Apartment kitchen' },
  { id: '5a8284b7fe8fa0b2', alt: 'Apartment bedroom' },
]
export const COMPARES: { id: string; photo: string; render: string; title: string }[] = [
  { id: 'b', photo: photo('b02e3899453826f7'), render: 'match2', title: 'Pools and beach from the lobby axis' },
  { id: 'a', photo: photo('6826fbb5e7ac8b20'), render: 'match1', title: 'North block and lap pool' },
]

/* ------------------------------------------------------------------ guided tour */
export const TOUR: { view: string; title: string; text: string; panel?: string }[] = [
  { view: 'context', title: 'Where it stands', text: 'TimurBay sits between Jalan Beserah and Balok Beach, north of Kuantan. Swiss-Garden Residences is next door.' },
  { view: 'aerialWest', title: 'From the road', text: 'A four-level podium lines the frontage. The two blocks rise behind it, and the sea fills the gap.' },
  { view: 'arrival', title: 'Arrival', text: 'Cars pass the guard house and stop at the covered drop-off beside the north block.' },
  { view: 'portal', title: 'The portal', text: 'A white box joins both blocks and frames the courtyard.' },
  { view: 'courtyard', title: 'The courtyard', text: 'Three pools, a palm garden and a timber deck sit between the wings.' },
  { view: 'hacksaw', title: 'Sawtooth balconies', text: 'Angled slabs give the side-facing apartments a line of sight to the water.' },
  { view: 'infinity', title: 'The infinity edge', text: 'The leisure pool ends at a curved weir, with a round sunken patio just inside it.' },
  { view: 'beach', title: 'Balok Beach', text: 'Step through the fence line and you are on the sand, looking back at both blocks.' },
  { view: 'hero', title: 'The whole picture', text: 'Explore on your own from here. Drag to look around, or pick any marker.' },
]

/* ------------------------------------------------------------------ accuracy */
export const ACCURACY: { grade: Grade; label: string; summary: string; items: string[] }[] = [
  {
    grade: 'verified', label: 'Verified', summary: 'Traced or counted directly from a map, plan-view image or photograph.',
    items: [
      'Position and outline of both blocks, the podium and the tennis court',
      'Fifteen storeys, façade bay count and the orange and grey stripe rhythm',
      'Sawtooth balconies, chamfered corners and the portal lobby',
      'Pool shapes, decks, planters, lawns and play surfaces',
      'Road centre lines, coastline and neighbouring footprints',
    ],
  },
  {
    grade: 'derived', label: 'Derived', summary: 'Scaled or read from photographs, so the size may be off by a few per cent.',
    items: [
      'Storey height of 3.2 m, which puts the roof at about 48 m',
      'Balcony depth, portal height, canopies and rooftop equipment',
      'Umbrellas, loungers, lamps and positions of trees inside the site',
      'Heights of the Swiss-Garden buildings',
    ],
  },
  {
    grade: 'approximate', label: 'Approximate', summary: 'Plausible fill where no reliable reference was found.',
    items: [
      'Beach profile, tide and the drop below the infinity edge',
      'Village house heights and roof colours',
      'Trees outside the site, parked cars and the horizon headland',
      'Which windows are lit at night',
    ],
  },
]
export const NOT_MODELLED = [
  'Apartment interiors, lobbies and indoor facilities. No plans were available to us.',
  'The unit count. BCI records 760 units and The Star reported 970, so this site does not state one.',
]

export const SOURCES: { label: string; detail: string; url: string }[] = [
  { label: 'Architecture Malaysia, volume 34 issue 3 (2022), pages 160 to 167', detail: 'Drone photographs, architects’ description and credits', url: 'https://www.pam.org.my/images/publications/am2022/34-3/AM34.3.pdf#page=83' },
  { label: 'timurbay.my', detail: 'Address, facilities and unit types', url: 'https://www.timurbay.my/' },
  { label: 'timurbayseafrontresidence.net', detail: 'Photographs, room types and contact details', url: 'https://timurbayseafrontresidence.net/photos/' },
  { label: 'OpenStreetMap contributors', detail: 'Footprints, roads and coastline, ODbL licence', url: 'https://www.openstreetmap.org/copyright' },
  { label: 'BCI Asia on Construction+', detail: 'Storeys, floor area and orientation', url: 'https://www.constructionplusasia.com/my/?p=37260' },
  { label: 'The Star, 10 June 2022', detail: 'Land area, completion and travel distances', url: 'https://www.thestar.com.my/starpicks/2022/06/10/beach-sanctuary-amidst-the-east-coast-buzz' },
  { label: 'Esri World Imagery', detail: 'Used to check positions; no imagery is reproduced here', url: 'https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9' },
]
export const CREDITS: [string, string][] = [
  ['Developer', 'PJD Sejahtera Sdn Bhd'],
  ['Architect', 'Akipraktis Architect'],
  ['Design architects', 'Ar Abdul Malek Hassan and Ryan Hardy'],
  ['Main contractor', 'OSK Construction'],
  ['Landscape', 'Urban Design Group'],
  ['Interior', 'Motto Designs'],
]

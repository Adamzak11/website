/**
 * Public contact details, copied from the operator's own website on 25 December 2026.
 * Change them here if another management company should receive enquiries.
 */
export const CONTACT = {
  operator: 'TSR International Sdn Bhd',
  registration: '1587735-X',
  phoneDisplay: '+60 18-218 4464',
  phone: '+60182184464',
  whatsapp: '60182184464',
  email: 'enquiry@timurbayseafrontresidence.net',
  website: 'https://timurbayseafrontresidence.net/',
  checkIn: '3:00 pm',
  checkOut: '12:00 noon',
}

export const PROPERTY = {
  name: 'TimurBay Seafront Residence',
  address: ['Jalan Kuantan-Kemaman', 'Kampung Sungai Karang Pantai', '26100 Kuantan, Pahang', 'Malaysia'],
  website: 'https://www.timurbay.my/',
  instagram: 'https://www.instagram.com/timurbayktn/',
  lat: 3.9007,
  lon: 103.365,
}

export const MAPS = {
  google: `https://www.google.com/maps/search/?api=1&query=${PROPERTY.lat}%2C${PROPERTY.lon}`,
  googleDirections: `https://www.google.com/maps/dir/?api=1&destination=${PROPERTY.lat}%2C${PROPERTY.lon}`,
  waze: `https://waze.com/ul?ll=${PROPERTY.lat}%2C${PROPERTY.lon}&navigate=yes`,
  osm: `https://www.openstreetmap.org/?mlat=${PROPERTY.lat}&mlon=${PROPERTY.lon}#map=17/${PROPERTY.lat}/${PROPERTY.lon}`,
  osmEmbed: `https://www.openstreetmap.org/export/embed.html?bbox=${PROPERTY.lon - 0.0062}%2C${PROPERTY.lat - 0.0038}%2C${PROPERTY.lon + 0.0062}%2C${PROPERTY.lat + 0.0038}&layer=mapnik&marker=${PROPERTY.lat}%2C${PROPERTY.lon}`,
}

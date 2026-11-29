import type { Place } from '../types'

/**
 * Demonstration locations, all inside Al Malaz district, Riyadh (coordinates taken from
 * OpenStreetMap). Using a fixed list means no geocoding API is needed.
 */
export const PLACES: Place[] = [
  {
    id: 'metro',
    name: 'Al Malaz Metro Station',
    kind: 'transit',
    blurb: 'Transit hub on Salah Ad Din Al Ayyubi Road',
    labelDir: 'left',
    lat: 24.66041,
    lng: 46.74455,
  },
  {
    id: 'kap',
    name: 'King Abdullah Park',
    kind: 'park',
    blurb: 'Large public park with shaded walking paths',
    labelDir: 'right',
    lat: 24.66654,
    lng: 46.73685,
  },
  {
    id: 'zoo',
    name: 'Malaz Zoo',
    kind: 'zoo',
    blurb: 'Family attraction, busier at weekends',
    labelDir: 'right',
    lat: 24.67677,
    lng: 46.73736,
  },
  {
    id: 'kuwait',
    name: 'Kuwait Roundabout Garden',
    kind: 'garden',
    blurb: 'Small garden on the western edge of the district',
    labelDir: 'top',
    lat: 24.66621,
    lng: 46.72823,
  },
  {
    id: 'hospital',
    name: 'Alam El Teb Hospital',
    kind: 'health',
    blurb: 'Appointments are easier after a calm walk',
    labelDir: 'right',
    lat: 24.6713,
    lng: 46.73308,
  },
]

export const PLACE_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p])) as Record<string, Place>

/** Map centre when no route is selected (Al Malaz, Riyadh). */
export const DISTRICT_CENTER: [number, number] = [24.6695, 46.7365]
export const DISTRICT_NAME = 'Al Malaz, Riyadh'

/** Approximate green areas, drawn only on the schematic fallback map. */
export const GREEN_AREAS = [
  { id: 'kap', name: 'King Abdullah Park', lat: 24.66654, lng: 46.73685, r: 320 },
  { id: 'zoo', name: 'Malaz Zoo', lat: 24.67677, lng: 46.73736, r: 330 },
  { id: 'kuwait', name: 'Kuwait Roundabout Garden', lat: 24.66621, lng: 46.72823, r: 110 },
]

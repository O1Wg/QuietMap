import { tr, type MessageKey } from '../i18n'
import type { Place } from '../types'

/**
 * Demonstration locations, all inside Al Malaz district, Riyadh (coordinates taken from
 * OpenStreetMap). Using a fixed list means no geocoding API is needed.
 */
/** Name and blurb are getters so they follow the current language. */
const place = (id: string, kind: Place['kind'], labelDir: Place['labelDir'], lat: number, lng: number): Place => ({
  id,
  kind,
  labelDir,
  lat,
  lng,
  get name() {
    return tr(`place.${id}.name` as MessageKey)
  },
  get blurb() {
    return tr(`place.${id}.blurb` as MessageKey)
  },
})

export const PLACES: Place[] = [
  place('metro', 'transit', 'left', 24.66041, 46.74455),
  place('kap', 'park', 'right', 24.66654, 46.73685),
  place('zoo', 'zoo', 'right', 24.67677, 46.73736),
  place('kuwait', 'garden', 'top', 24.66621, 46.72823),
  place('hospital', 'health', 'right', 24.6713, 46.73308),
]

export const PLACE_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p])) as Record<string, Place>

/** Map centre when no route is selected (Al Malaz, Riyadh). */
export const DISTRICT_CENTER: [number, number] = [24.6695, 46.7365]
export const getDistrictName = () => tr('district')

/** Approximate green areas, drawn only on the schematic fallback map. */
export const GREEN_AREAS = [
  { id: 'kap', get name() { return tr('place.kap.name') }, lat: 24.66654, lng: 46.73685, r: 320 },
  { id: 'zoo', get name() { return tr('place.zoo.name') }, lat: 24.67677, lng: 46.73736, r: 330 },
  { id: 'kuwait', get name() { return tr('place.kuwait.name') }, lat: 24.66621, lng: 46.72823, r: 110 },
]

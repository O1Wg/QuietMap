/** The four presets, plus `custom`: weights the user sets themselves (see data/moods.ts). */
export type Mood = 'peaceful' | 'solitude' | 'scenic' | 'efficient' | 'custom'

/**
 * `tuned` is computed for the chosen mood and `limit` for the extra minutes the user will accept;
 * the other three are fixed styles.
 */
export type RouteKind = 'fastest' | 'balanced' | 'peaceful' | 'tuned' | 'limit'

export type PlaceKind = 'transit' | 'park' | 'zoo' | 'garden' | 'health'

export type LatLng = [number, number] // [lat, lng]

export interface Place {
  id: string
  name: string
  kind: PlaceKind
  blurb: string
  /** where the map label sits relative to the pin (default: bottom) */
  labelDir?: 'top' | 'bottom' | 'left' | 'right'
  lat: number
  lng: number
}

/** Normalised 0–100 attributes. Higher always means a more desirable condition. */
export interface RouteAttributes {
  noise: number // noise comfort
  crowd: number // crowd comfort
  efficiency: number // travel efficiency
  greenery: number // natural surroundings
}

export type ManeuverType =
  | 'left'
  | 'right'
  | 'slight-left'
  | 'slight-right'
  | 'sharp-left'
  | 'sharp-right'
  | 'straight'
  | 'uturn'

export interface Maneuver {
  /** index into route.coords where the maneuver happens */
  at: number
  type: ManeuverType
  name?: string
}

export interface Route {
  id: string
  kind: RouteKind
  from: string
  to: string
  /** name of the green area the route passes through, if any */
  via: string | null
  /** the mood a `tuned` route was computed for */
  mood?: Mood
  /** the extra minutes a `limit` route was allowed over the fastest walk */
  limitMin?: number
  /** share of the walk (0-100) that follows secondary or primary roads */
  mainRoadPct?: number
  distanceM: number
  durationMin: number
  attributes: RouteAttributes
  /** Hard constraints: a route failing either is never recommended. */
  safe: boolean
  legalAccess: boolean
  /** [lng, lat] pairs, as produced by the generator (GeoJSON order) */
  coords: [number, number][]
  steps: Maneuver[]
}

export interface MoodDefinition {
  id: Mood
  title: string
  description: string
  weights: Record<keyof RouteAttributes, number>
}

export interface ScoredRoute {
  route: Route
  /** mood compatibility 0–100 */
  score: number
  recommended: boolean
}

export type Screen =
  | 'welcome'
  | 'intro'
  | 'mood'
  | 'explore'
  | 'routes'
  | 'navigation'
  | 'arrival'

export interface JourneySummary {
  routeId: string
  score: number
  durationMin: number
  distanceM: number
}

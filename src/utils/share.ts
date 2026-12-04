import { MOOD_BY_ID } from '../data/moods'
import { PLACE_BY_ID } from '../data/places'
import type { Mood } from '../types'

export interface SharedTrip {
  from: string
  to: string
  mood: Mood
}

/** Reads ?from=&to=&mood= and returns a trip only when every part is valid. */
export function readSharedTrip(search: string = window.location.search): SharedTrip | null {
  const p = new URLSearchParams(search)
  const from = p.get('from')
  const to = p.get('to')
  const mood = p.get('mood')
  if (!from || !to || from === to || !mood) return null
  if (!(from in PLACE_BY_ID) || !(to in PLACE_BY_ID) || !(mood in MOOD_BY_ID)) return null
  return { from, to, mood: mood as Mood }
}

/** Keeps only the trip params in the address bar (preserves other params such as ?tiles=off). */
export function tripUrl(trip: SharedTrip | null): string {
  const url = new URL(window.location.href)
  for (const k of ['from', 'to', 'mood']) url.searchParams.delete(k)
  if (trip) {
    url.searchParams.set('from', trip.from)
    url.searchParams.set('to', trip.to)
    url.searchParams.set('mood', trip.mood)
  }
  return url.toString()
}

import { formatImportance, getCustomImportance, MOOD_BY_ID, parseImportance, setCustomImportance } from '../data/moods'
import { PLACE_BY_ID } from '../data/places'
import type { Mood } from '../types'

export interface SharedTrip {
  from: string
  to: string
  mood: Mood
}

/**
 * Reads ?from=&to=&mood= and returns a trip only when every part is valid.
 * A custom mood also needs ?w=noise,crowd,time,greenery (each 0-10); they are applied so the link looks the same for everyone.
 */
export function readSharedTrip(search: string = window.location.search): SharedTrip | null {
  const p = new URLSearchParams(search)
  const from = p.get('from')
  const to = p.get('to')
  const mood = p.get('mood')
  if (!from || !to || from === to || !mood) return null
  if (!(from in PLACE_BY_ID) || !(to in PLACE_BY_ID) || !(mood in MOOD_BY_ID)) return null
  if (mood === 'custom') {
    const weights = parseImportance(p.get('w'))
    if (!weights) return null
    setCustomImportance(weights, false) // this visit only: do not overwrite the viewer's own saved mood
  }
  return { from, to, mood: mood as Mood }
}

/** Keeps only the trip params in the address bar (preserves other params such as ?tiles=off). */
export function tripUrl(trip: SharedTrip | null): string {
  const url = new URL(window.location.href)
  for (const k of ['from', 'to', 'mood', 'w']) url.searchParams.delete(k)
  if (trip) {
    url.searchParams.set('from', trip.from)
    url.searchParams.set('to', trip.to)
    url.searchParams.set('mood', trip.mood)
    if (trip.mood === 'custom') url.searchParams.set('w', formatImportance(getCustomImportance()))
  }
  return url.toString()
}

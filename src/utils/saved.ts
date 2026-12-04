import type { Mood } from '../types'

export interface SavedTrip {
  from: string
  to: string
  mood: Mood
}

const KEY = 'quietmap.trips.v1'
const MAX = 6

export function loadTrips(): SavedTrip[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as SavedTrip[]) : []
  } catch {
    return []
  }
}

const same = (a: SavedTrip, b: SavedTrip) => a.from === b.from && a.to === b.to && a.mood === b.mood

export const isSaved = (trip: SavedTrip): boolean => loadTrips().some((t) => same(t, trip))

function store(trips: SavedTrip[]): SavedTrip[] {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(trips))
  } catch {
    /* storage blocked: not remembered */
  }
  return trips
}

/** Saves the trip if new, removes it if already saved. Newest first, at most six. */
export function toggleTrip(trip: SavedTrip): SavedTrip[] {
  const all = loadTrips()
  return store(all.some((t) => same(t, trip)) ? all.filter((t) => !same(t, trip)) : [trip, ...all].slice(0, MAX))
}

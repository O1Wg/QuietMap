import { beforeEach, describe, expect, it } from 'vitest'
import { isSaved, loadTrips, toggleTrip } from '../utils/saved'

const trip = (to: string) => ({ from: 'metro', to, mood: 'peaceful' as const })

describe('saved trips', () => {
  beforeEach(() => window.localStorage.clear())

  it('saves a trip, and removes it when toggled again', () => {
    expect(isSaved(trip('zoo'))).toBe(false)
    toggleTrip(trip('zoo'))
    expect(isSaved(trip('zoo'))).toBe(true)
    toggleTrip(trip('zoo'))
    expect(isSaved(trip('zoo'))).toBe(false)
  })

  it('treats a different mood as a different trip', () => {
    toggleTrip(trip('zoo'))
    expect(isSaved({ ...trip('zoo'), mood: 'scenic' })).toBe(false)
  })

  it('lists the newest first and keeps at most six', () => {
    for (const to of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) toggleTrip(trip(to))
    const trips = loadTrips()
    expect(trips).toHaveLength(6)
    expect(trips[0].to).toBe('g')
    expect(trips.some((t) => t.to === 'a')).toBe(false)
  })

  it('survives corrupt storage', () => {
    window.localStorage.setItem('quietmap.trips.v1', '{not json')
    expect(loadTrips()).toEqual([])
  })
})

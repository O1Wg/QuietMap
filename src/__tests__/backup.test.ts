import { beforeEach, describe, expect, it } from 'vitest'
import { applyBackup, buildBackup, MAX_BACKUP_BYTES, parseBackup } from '../utils/backup'
import { loadWalks, saveWalk } from '../utils/history'
import { loadTrips, toggleTrip } from '../utils/saved'

const trip = (to: string) => ({ from: 'metro', to, mood: 'peaceful' as const })
const walk = (at: number) => ({ from: 'metro', to: 'zoo', mood: 'peaceful' as const, routeKind: 'peaceful', rating: 4, at })

describe('backup', () => {
  beforeEach(() => window.localStorage.clear())

  it('round-trips trips, ratings and shareable settings', () => {
    toggleTrip(trip('zoo'))
    saveWalk(walk(1_700_000_000_000))
    window.localStorage.setItem('quietmap.pace.v1', 'brisk')
    window.localStorage.setItem('quietmap.units.v1', 'imperial')
    window.localStorage.setItem('quietmap.lang.v1', 'ar')
    const file = JSON.stringify(buildBackup())

    window.localStorage.clear()
    const parsed = parseBackup(file)
    expect(parsed).not.toBeNull()
    expect(applyBackup(parsed!)).toBe(true)
    expect(loadTrips()).toEqual([trip('zoo')])
    expect(loadWalks()).toEqual([walk(1_700_000_000_000)])
    expect(window.localStorage.getItem('quietmap.pace.v1')).toBe('brisk')
    expect(window.localStorage.getItem('quietmap.units.v1')).toBe('imperial')
    expect(window.localStorage.getItem('quietmap.lang.v1')).toBe('ar')
  })

  it('leaves device-only settings out of the file', () => {
    for (const k of ['theme', 'calm', 'voice', 'haptics', 'live']) window.localStorage.setItem(`quietmap.${k}.v1`, 'on')
    const text = JSON.stringify(buildBackup())
    for (const k of ['theme', 'calm', 'voice', 'haptics', 'live']) expect(text).not.toContain(k)
  })

  it('rejects files that are not a QuietMap backup', () => {
    expect(parseBackup('not json')).toBeNull()
    expect(parseBackup('[]')).toBeNull()
    expect(parseBackup(JSON.stringify({ app: 'other', version: 1 }))).toBeNull()
    expect(parseBackup(JSON.stringify({ app: 'quietmap', version: 99 }))).toBeNull()
    expect(parseBackup(' '.repeat(MAX_BACKUP_BYTES + 1))).toBeNull()
  })

  it('drops invalid entries instead of storing them', () => {
    const parsed = parseBackup(
      JSON.stringify({
        app: 'quietmap',
        version: 1,
        trips: [trip('zoo'), { from: 'nowhere', to: 'zoo', mood: 'peaceful' }, { from: 'metro', to: 'zoo', mood: 'bogus' }, 'x'],
        walks: [walk(5), { ...walk(6), rating: 9 }, { ...walk(7), routeKind: '<script>' }, { ...walk(8), at: 'soon' }],
        settings: { pace: 'warp', units: 'imperial', customMood: { noise: 99, crowd: -3, efficiency: 2.6, greenery: 'x' } },
      }),
    )
    expect(parsed!.trips).toEqual([trip('zoo')])
    expect(parsed!.walks).toEqual([walk(5)])
    expect(parsed!.settings).toEqual({ units: 'imperial' })
  })

  it('clamps the custom mood weights to 0-10', () => {
    const parsed = parseBackup(
      JSON.stringify({ app: 'quietmap', version: 1, settings: { customMood: { noise: 99, crowd: -3, efficiency: 2.6, greenery: 5 } } }),
    )
    expect(parsed!.settings.customMood).toEqual({ noise: 10, crowd: 0, efficiency: 3, greenery: 5 })
  })

  it('merges without duplicates and keeps at most six trips', () => {
    toggleTrip(trip('zoo'))
    const incoming = ['peaceful', 'scenic', 'solitude', 'efficient'].flatMap((mood) =>
      ['zoo', 'kap', 'kuwait'].map((to) => ({ from: 'metro', to, mood: mood as 'peaceful' })),
    )
    applyBackup({ app: 'quietmap', version: 1, exportedAt: '', trips: incoming, walks: [], settings: {} })
    const trips = loadTrips()
    expect(trips).toHaveLength(6)
    expect(trips[0]).toEqual(trip('zoo'))
    expect(new Set(trips.map((t) => `${t.to}${t.mood}`)).size).toBe(6)
  })

  it('keeps at most fifty ratings, dropping the oldest', () => {
    const walks = Array.from({ length: 60 }, (_, i) => walk(1_000 + i))
    applyBackup({ app: 'quietmap', version: 1, exportedAt: '', trips: [], walks, settings: {} })
    const stored = loadWalks()
    expect(stored).toHaveLength(50)
    expect(stored[0].at).toBe(1_010)
  })

  it('survives corrupt storage when exporting', () => {
    window.localStorage.setItem('quietmap.trips.v1', '{oops')
    window.localStorage.setItem('quietmap.custom-mood.v1', '{oops')
    const b = buildBackup()
    expect(b.trips).toEqual([])
    expect(b.settings).toEqual({})
  })
})

import { describe, expect, it } from 'vitest'
import type { Route } from '../types'
import { band, compatibility, scoreRoutes } from '../utils/scoring'

const attrs = (noise: number, crowd: number, efficiency: number, greenery: number) => ({ noise, crowd, efficiency, greenery })
const route = (over: Partial<Route> & { id: string }): Route =>
  ({ kind: 'fastest', from: 'metro', to: 'zoo', distanceM: 1000, durationMin: 13, safe: true, legalAccess: true, coords: [], steps: [], attributes: attrs(50, 50, 50, 50), ...over }) as Route

describe('band', () => {
  it('splits 0-100 into Low, Moderate and High', () => {
    expect(band(0)).toBe('Low')
    expect(band(44)).toBe('Low')
    expect(band(45)).toBe('Moderate')
    expect(band(69)).toBe('Moderate')
    expect(band(70)).toBe('High')
    expect(band(100)).toBe('High')
  })
})

describe('compatibility', () => {
  it('is 100 for a perfect route and 0 for the worst, whatever the mood', () => {
    for (const mood of ['peaceful', 'solitude', 'scenic', 'efficient'] as const) {
      expect(compatibility(attrs(100, 100, 100, 100), mood)).toBe(100)
      expect(compatibility(attrs(0, 0, 0, 0), mood)).toBe(0)
    }
  })

  it('rewards quiet more in Peaceful and speed more in Efficient', () => {
    const quiet = attrs(100, 100, 0, 100)
    const quick = attrs(0, 0, 100, 0)
    expect(compatibility(quiet, 'peaceful')).toBeGreaterThan(compatibility(quick, 'peaceful'))
    expect(compatibility(quick, 'efficient')).toBeGreaterThan(compatibility(quiet, 'efficient'))
  })
})

describe('scoreRoutes', () => {
  it('recommends exactly one eligible route, the best match', () => {
    const scored = scoreRoutes([route({ id: 'a', attributes: attrs(90, 90, 40, 90) }), route({ id: 'b', attributes: attrs(10, 10, 100, 10) })], 'peaceful')
    expect(scored.filter((s) => s.recommended)).toHaveLength(1)
    expect(scored.find((s) => s.recommended)!.route.id).toBe('a')
  })

  it('never recommends an unsafe or inaccessible route, however good its score', () => {
    const scored = scoreRoutes(
      [route({ id: 'unsafe', safe: false, attributes: attrs(100, 100, 100, 100) }), route({ id: 'noaccess', legalAccess: false, attributes: attrs(100, 100, 100, 100) }), route({ id: 'ok' })],
      'peaceful',
    )
    expect(scored.map((s) => s.route.id)).toEqual(['ok'])
    expect(scored[0].recommended).toBe(true)
  })

  it('breaks a tie by efficiency, then shorter distance', () => {
    const tie = scoreRoutes([route({ id: 'long', distanceM: 2000 }), route({ id: 'short', distanceM: 1000 })], 'peaceful')
    expect(tie.find((s) => s.recommended)!.route.id).toBe('short')
  })
})

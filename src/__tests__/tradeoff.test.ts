import { describe, expect, it } from 'vitest'
import type { Route } from '../types'
import { tradeOff } from '../utils/display'

const route = (over: Partial<Route> & { id: string }): Route =>
  ({ kind: 'fastest', from: 'metro', to: 'zoo', distanceM: 2800, durationMin: 38, mainRoadPct: 83, safe: true, legalAccess: true, coords: [], steps: [], attributes: { noise: 40, crowd: 40, efficiency: 100, greenery: 20 }, ...over }) as Route

describe('tradeOff', () => {
  const fastest = route({ id: 'f' })

  it('says nothing for the fastest route itself, or when there is no fastest to compare with', () => {
    expect(tradeOff(fastest, fastest)).toBeNull()
    expect(tradeOff(route({ id: 'p' }), undefined)).toBeNull()
  })

  it('states the extra minutes and what you gain', () => {
    const peaceful = route({ id: 'p', durationMin: 42, mainRoadPct: 37, attributes: { noise: 61, crowd: 54, efficiency: 80, greenery: 20 } })
    const t = tradeOff(peaceful, fastest)!
    expect(t.cost).toBe('+4 min')
    expect(t.gains).toEqual(['46% less on main roads', '21 pts quieter', '14 pts less crowded'])
  })

  it('leaves out gains that are too small to mention', () => {
    const near = route({ id: 'n', durationMin: 39, mainRoadPct: 81, attributes: { noise: 42, crowd: 41, efficiency: 100, greenery: 22 } })
    expect(tradeOff(near, fastest)!.gains).toEqual([])
  })

  it('reports a route that is not slower', () => {
    expect(tradeOff(route({ id: 'q', durationMin: 38 }), fastest)!.cost).not.toContain('+')
  })
})

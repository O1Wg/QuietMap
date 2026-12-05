import { describe, expect, it } from 'vitest'
import { planRoutes } from '../routing/planner'

describe('planRoutes with an extra-minutes budget', () => {
  it('never shows a route over budget, and always keeps the fastest', () => {
    const all = planRoutes('zoo', 'kap', 'peaceful')
    const fastest = all.find((r) => r.kind === 'fastest')!
    for (const extra of [0, 2, 5]) {
      const routes = planRoutes('zoo', 'kap', 'peaceful', extra)
      expect(routes.some((r) => r.kind === 'fastest')).toBe(true)
      for (const r of routes) {
        if (r.kind !== 'fastest') expect(r.durationMin - fastest.durationMin).toBeLessThanOrEqual(extra + 1e-9)
      }
    }
  })

  it('returns nothing for the same place or a missing place', () => {
    expect(planRoutes('zoo', 'zoo', 'peaceful')).toEqual([])
    expect(planRoutes(null, 'kap', 'peaceful')).toEqual([])
    expect(planRoutes('zoo', null, 'peaceful')).toEqual([])
  })
})

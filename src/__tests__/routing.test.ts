import { describe, expect, it } from 'vitest'
import { planRoutes } from '../routing/planner'

describe('route planning (Al Malaz Metro to Malaz Zoo)', () => {
  const routes = planRoutes('metro', 'zoo', 'peaceful')
  const by = (kind: string) => routes.find((r) => r.kind === kind)

  it('always includes a fastest route and it is the shortest in time', () => {
    const fastest = by('fastest')
    expect(fastest).toBeDefined()
    for (const r of routes) expect(r.durationMin).toBeGreaterThanOrEqual(fastest!.durationMin)
  })

  it('the peaceful route uses fewer main roads than the fastest', () => {
    expect(by('peaceful')!.mainRoadPct ?? 100).toBeLessThan(by('fastest')!.mainRoadPct ?? 0)
  })

  it('never offers an unsafe or inaccessible route', () => {
    for (const r of routes) {
      expect(r.safe).toBe(true)
      expect(r.legalAccess).toBe(true)
    }
  })

  it('a time limit keeps every route within the extra-minute budget', () => {
    const limited = planRoutes('metro', 'zoo', 'peaceful', 3)
    const fastest = limited.find((r) => r.kind === 'fastest')!
    for (const r of limited) expect(r.durationMin - fastest.durationMin).toBeLessThanOrEqual(3)
  })

  it('returns nothing for a missing or identical place', () => {
    expect(planRoutes(null, 'zoo', 'peaceful')).toEqual([])
    expect(planRoutes('zoo', 'zoo', 'peaceful')).toEqual([])
  })
})

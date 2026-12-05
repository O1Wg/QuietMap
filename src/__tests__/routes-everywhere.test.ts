import { describe, expect, it } from 'vitest'
import { PLACES } from '../data/places'
import { planRoutes } from '../routing/planner'

describe('every pair of demo places', () => {
  const pairs = PLACES.flatMap((a) => PLACES.filter((b) => b.id !== a.id).map((b) => [a.id, b.id] as const))

  it('can be routed in every mood, with a fastest route that starts and ends at the right places', () => {
    for (const [from, to] of pairs) {
      for (const mood of ['peaceful', 'efficient'] as const) {
        const routes = planRoutes(from, to, mood)
        const fastest = routes.find((r) => r.kind === 'fastest')
        expect(fastest, `${from} to ${to} (${mood})`).toBeDefined()
        expect(fastest!.from).toBe(from)
        expect(fastest!.to).toBe(to)
        expect(fastest!.coords.length).toBeGreaterThan(1)
        expect(fastest!.distanceM).toBeGreaterThan(0)
      }
    }
  })

  it('gives attribute scores between 0 and 100', () => {
    for (const [from, to] of pairs) {
      for (const r of planRoutes(from, to, 'peaceful')) {
        for (const v of Object.values(r.attributes)) {
          expect(v).toBeGreaterThanOrEqual(0)
          expect(v).toBeLessThanOrEqual(100)
        }
      }
    }
  })
})

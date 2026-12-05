import { describe, expect, it } from 'vitest'
import { planRoutes } from '../routing/planner'
import { buildPath, pointAt } from '../utils/geo'
import { projectOnRoute } from '../utils/gps'

const route = planRoutes('zoo', 'kap', 'peaceful')[0]
const path = buildPath(route)

describe('projecting a GPS position onto a route', () => {
  it('puts a point on the route at the distance walked', () => {
    for (const frac of [0, 0.25, 0.5, 0.9, 1]) {
      const d = path.total * frac
      const [lat, lng] = pointAt(route, path, d).pos
      const p = projectOnRoute(route, path, lat, lng)
      expect(p.off).toBeLessThan(1)
      expect(Math.abs(p.along - d)).toBeLessThan(2)
    }
  })

  it('measures how far a point is from the line', () => {
    const [lat, lng] = pointAt(route, path, path.total / 2).pos
    // 0.0005 degrees of latitude is about 55 m
    const p = projectOnRoute(route, path, lat + 0.0005, lng)
    expect(p.off).toBeGreaterThan(0)
    expect(p.off).toBeLessThanOrEqual(56)
  })

  it('clamps points beyond either end of a straight route', () => {
    const straight = { coords: [[46.73, 24.67], [46.73, 24.68]] } as unknown as typeof route
    const sp = buildPath(straight)
    expect(projectOnRoute(straight, sp, 24.66, 46.73).along).toBeCloseTo(0, 5)
    expect(projectOnRoute(straight, sp, 24.69, 46.73).along).toBeCloseTo(sp.total, 5)
    expect(projectOnRoute(straight, sp, 24.675, 46.7301).off).toBeGreaterThan(5)
  })
})

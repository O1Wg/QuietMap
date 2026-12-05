import { describe, expect, it } from 'vitest'
import type { Route } from '../types'
import { buildPath, distance, pointAt } from '../utils/geo'

describe('distance', () => {
  it('is zero for the same point and symmetric', () => {
    const a: [number, number] = [46.737, 24.676]
    const b: [number, number] = [46.728, 24.666]
    expect(distance(a, a)).toBe(0)
    expect(distance(a, b)).toBeCloseTo(distance(b, a), 6)
  })

  it('matches a known length: one degree of latitude is about 111 km', () => {
    expect(distance([46, 24], [46, 25])).toBeGreaterThan(110_000)
    expect(distance([46, 24], [46, 25])).toBeLessThan(112_000)
  })
})

describe('path along a route', () => {
  const route = { coords: [[46, 24], [46, 24.001], [46, 24.002]], steps: [] } as unknown as Route
  const path = buildPath(route)

  it('accumulates length vertex by vertex', () => {
    expect(path.cum[0]).toBe(0)
    expect(path.cum[1]).toBeGreaterThan(100)
    expect(path.total).toBeCloseTo(path.cum[2], 6)
  })

  it('finds the walker at the start, middle and end', () => {
    const start = pointAt(route, path, 0)
    const end = pointAt(route, path, path.total)
    const mid = pointAt(route, path, path.total / 2)
    expect(start.pos[0]).toBeCloseTo(24, 6)
    expect(end.pos[0]).toBeCloseTo(24.002, 6)
    expect(mid.pos[0]).toBeCloseTo(24.001, 4)
  })

  it('does not run past either end', () => {
    expect(pointAt(route, path, -50).pos[0]).toBeCloseTo(24, 6)
    expect(pointAt(route, path, path.total + 500).pos[0]).toBeCloseTo(24.002, 6)
  })
})

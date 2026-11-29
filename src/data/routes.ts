import type { Route } from '../types'
import generated from './routes.generated.json'

/**
 * Predefined demonstration routes between every pair of demo locations.
 * Geometry follows real walkable ways in Al Malaz (generated once by
 * scripts/generate-routes.mjs). Noise, crowd and greenery values are SIMULATED.
 */
export const ROUTES = generated.routes as unknown as Route[]

export function getRoutesBetween(fromId: string | null, toId: string | null): Route[] {
  if (!fromId || !toId || fromId === toId) return []
  const order = { fastest: 0, balanced: 1, peaceful: 2 } as const
  return ROUTES.filter((r) => r.from === fromId && r.to === toId).sort(
    (a, b) => order[a.kind] - order[b.kind],
  )
}

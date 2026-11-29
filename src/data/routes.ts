import { planRoutes } from '../routing/planner'
import type { Mood, Route } from '../types'

/**
 * Routes between two demo locations for a mood.
 *
 * They are computed in the browser by A* over the Al Malaz walking network
 * (src/data/graph.generated.json, built once by scripts/generate-graph.mjs from OpenStreetMap).
 * The streets are real. The noise, crowd and greenery level of each street is SIMULATED.
 */
export function getRoutesBetween(fromId: string | null, toId: string | null, mood: Mood): Route[] {
  return planRoutes(fromId, toId, mood)
}

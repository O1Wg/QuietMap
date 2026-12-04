import type { MoodDefinition } from '../types'
import type { GraphEdge } from './graph'

export type Weights = MoodDefinition['weights']

/** Walking pace used for every duration, in metres per minute (75 = 4.5 km/h). The user can change it. */
let walkMPerMin = 75
export const getWalkSpeed = (): number => walkMPerMin
export function setWalkSpeed(v: number): void {
  walkMPerMin = v
}

/** Reference trip length in minutes. Only normalises the numbers so all four terms share a scale. */
const T_REF_MIN = 12

/**
 * Cost of walking one street segment: its time share, times the weighted sum of what you dislike about it.
 *
 *   cost = (minutes / T_REF) x ( w_speed + w_noise x noise + w_crowd x crowd + w_green x (1 - green) )
 *
 * Every term is intensity x time, i.e. exposure, so the cost is additive over a route and never negative.
 * That is what makes Dijkstra and A* exact: a mood is just a weight set.
 */
export function edgeCost(e: GraphEdge, w: Weights): number {
  const t = e.lengthM / walkMPerMin / T_REF_MIN
  return t * (w.efficiency + w.noise * (e.noise / 100) + w.crowd * (e.crowd / 100) + w.greenery * (1 - e.green / 100))
}

/** The three fixed route styles shown next to the mood-tuned route. Each row sums to 1. */
export const STYLE_WEIGHTS: Record<'fastest' | 'balanced' | 'peaceful', Weights> = {
  fastest: { noise: 0, crowd: 0, efficiency: 1, greenery: 0 },
  balanced: { noise: 0.25, crowd: 0.25, efficiency: 0.4, greenery: 0.1 },
  peaceful: { noise: 0.4, crowd: 0.2, efficiency: 0.1, greenery: 0.3 },
}

/** Longest detour each style may take, as a multiple of the fastest walk. */
export const MAX_DETOUR = { balanced: 1.35, peaceful: 1.6, tuned: 1.8 } as const

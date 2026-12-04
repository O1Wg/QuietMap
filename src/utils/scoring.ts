import { MOOD_BY_ID } from '../data/moods'
import { tr, type MessageKey } from '../i18n'
import type { Mood, Route, RouteAttributes, ScoredRoute } from '../types'

/** Weighted sum of the four normalised attributes → 0–100. */
export function compatibility(attrs: RouteAttributes, mood: Mood): number {
  const w = MOOD_BY_ID[mood].weights
  const raw =
    attrs.noise * w.noise +
    attrs.crowd * w.crowd +
    attrs.efficiency * w.efficiency +
    attrs.greenery * w.greenery
  return Math.round(raw)
}

/**
 * Mandatory constraints come first: a route that is unsafe or lacks legal access is never
 * eligible, however quiet it is. Among eligible routes the highest compatibility is
 * recommended (ties are broken by travel efficiency, then shorter distance).
 */
export function scoreRoutes(routes: Route[], mood: Mood): ScoredRoute[] {
  const scored = routes.map((route) => ({
    route,
    score: compatibility(route.attributes, mood),
    eligible: route.safe && route.legalAccess,
  }))
  const best = scored
    .filter((s) => s.eligible)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.route.attributes.efficiency - a.route.attributes.efficiency ||
        a.route.distanceM - b.route.distanceM,
    )[0]
  return scored
    .filter((s) => s.eligible)
    .map((s) => ({ route: s.route, score: s.score, recommended: s === best }))
}

/** Short qualitative label for a 0–100 attribute. */
export function band(value: number): 'Low' | 'Moderate' | 'High' {
  if (value >= 70) return 'High'
  if (value >= 45) return 'Moderate'
  return 'Low'
}

/** `band` in the current language. */
export const bandLabel = (value: number): string => tr(`band.${band(value)}` as MessageKey)

import type { Route } from '../types'
import type { PathData } from './geo'

/** A position further than this from the route counts as "off route". */
export const OFF_ROUTE_M = 40
/** Fixes less precise than this are ignored: they would make the walker jump around. */
export const MAX_ACCURACY_M = 60
/** You have arrived when this close to the end of the route. */
export const ARRIVE_M = 25

export const gpsSupported = (): boolean => typeof navigator !== 'undefined' && 'geolocation' in navigator

/**
 * Where a real position falls on the route: metres travelled along it (`along`) and how far
 * from the line it is (`off`). Works segment by segment on a local flat approximation, which is
 * accurate to well under a metre over the few hundred metres of one street segment.
 */
export function projectOnRoute(route: Route, path: PathData, lat: number, lng: number): { along: number; off: number } {
  const c = route.coords
  const mPerDegLat = 111_320
  const mPerDegLng = 111_320 * Math.cos((lat * Math.PI) / 180)
  let best = { along: 0, off: Infinity }
  for (let i = 1; i < c.length; i++) {
    const ax = (c[i - 1][0] - lng) * mPerDegLng
    const ay = (c[i - 1][1] - lat) * mPerDegLat
    const bx = (c[i][0] - lng) * mPerDegLng
    const by = (c[i][1] - lat) * mPerDegLat
    const dx = bx - ax
    const dy = by - ay
    const len2 = dx * dx + dy * dy
    // The point is the origin here; t is where it lands on segment a->b, clamped to the segment.
    const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0
    const off = Math.hypot(ax + dx * t, ay + dy * t)
    if (off < best.off) best = { along: path.cum[i - 1] + (path.cum[i] - path.cum[i - 1]) * t, off }
  }
  return best
}

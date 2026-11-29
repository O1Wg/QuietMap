import type { Maneuver, Route } from '../types'

const R = 6371000
const rad = (d: number) => (d * Math.PI) / 180

/** Great-circle distance in metres between two [lng, lat] points. */
export function distance(a: [number, number], b: [number, number]): number {
  const dLat = rad(b[1] - a[1])
  const dLng = rad(b[0] - a[0])
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

/** Precomputed geometry used by the navigation simulation. */
export interface PathData {
  cum: number[] // cumulative distance (m) at each vertex
  total: number
}

export function buildPath(route: Route): PathData {
  const cum = [0]
  for (let i = 1; i < route.coords.length; i++) {
    cum.push(cum[i - 1] + distance(route.coords[i - 1], route.coords[i]))
  }
  return { cum, total: cum[cum.length - 1] }
}

/** Position [lat, lng] and segment index after travelling `d` metres. */
export function pointAt(
  route: Route,
  path: PathData,
  d: number,
): { pos: [number, number]; index: number } {
  const c = route.coords
  const dist = Math.max(0, Math.min(path.total, d))
  let i = 1
  while (i < c.length - 1 && path.cum[i] < dist) i++
  const segLen = path.cum[i] - path.cum[i - 1] || 1
  const t = Math.max(0, Math.min(1, (dist - path.cum[i - 1]) / segLen))
  const lng = c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t
  const lat = c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t
  return { pos: [lat, lng], index: i - 1 }
}

export function toLatLngs(coords: [number, number][]): [number, number][] {
  return coords.map(([lng, lat]) => [lat, lng])
}

/** Next maneuver strictly ahead of the walker, with distance until it. */
export function nextManeuver(
  route: Route,
  path: PathData,
  d: number,
): { maneuver: Maneuver | null; distanceTo: number } {
  for (const m of route.steps) {
    const at = path.cum[m.at]
    if (at > d + 4) return { maneuver: m, distanceTo: at - d }
  }
  return { maneuver: null, distanceTo: Math.max(0, path.total - d) }
}

import type { Mood } from '../types'

export interface RatedWalk {
  from: string
  to: string
  mood: Mood
  routeKind: string
  rating: number // 1-5 leaves
  at: number // epoch ms
}

const KEY = 'quietmap.walks.v1'
const MAX = 50

/** Ratings stay on this device only. Every storage call is guarded: private windows can block it. */
export function loadWalks(): RatedWalk[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as RatedWalk[]) : []
  } catch {
    return []
  }
}

/** Saves or updates the rating for one walk (same trip and route within the last hour counts as the same walk). */
export function saveWalk(walk: RatedWalk): RatedWalk[] {
  const all = loadWalks()
  const same = (w: RatedWalk) =>
    w.from === walk.from && w.to === walk.to && w.routeKind === walk.routeKind && walk.at - w.at < 3_600_000
  const next = [...all.filter((w) => !same(w)), walk].slice(-MAX)
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage blocked: the rating just isn't kept */
  }
  return next
}

export function averageRating(walks: RatedWalk[]): number | null {
  if (!walks.length) return null
  return Math.round((walks.reduce((s, w) => s + w.rating, 0) / walks.length) * 10) / 10
}

export function clearWalks(): void {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* nothing to clear if storage is blocked */
  }
}

/** The kind of route this person has rated highest on average. Needs at least two walks to say anything. */
export function bestKind(walks: RatedWalk[]): { kind: string; avg: number } | null {
  if (walks.length < 2) return null
  const by = new Map<string, number[]>()
  for (const w of walks) by.set(w.routeKind, [...(by.get(w.routeKind) ?? []), w.rating])
  let best: { kind: string; avg: number } | null = null
  for (const [kind, ratings] of by) {
    const avg = ratings.reduce((s, r) => s + r, 0) / ratings.length
    if (!best || avg > best.avg) best = { kind, avg }
  }
  return best && { kind: best.kind, avg: Math.round(best.avg * 10) / 10 }
}

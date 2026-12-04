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

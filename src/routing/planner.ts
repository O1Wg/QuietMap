import { MOOD_BY_ID } from '../data/moods'
import { PLACE_BY_ID } from '../data/places'
import type { Maneuver, ManeuverType, Mood, Place, Route, RouteAttributes } from '../types'
import { distance } from '../utils/geo'
import { compatibility } from '../utils/scoring'
import { edgeCost, MAX_DETOUR, getWalkSpeed, STYLE_WEIGHTS, type Weights } from './cost'
import { GRAPH, nearestNode, type GraphEdge } from './graph'
import { shortestPath, type PathResult } from './search'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const sumLength = (edges: GraphEdge[]) => edges.reduce((s, e) => s + e.lengthM, 0)
const MAIN_ROADS = new Set(['secondary', 'primary', 'trunk'])

/* ---------- comfort attributes (same 0-100 "higher is better" scale the app already uses) ---------- */

function attributesOf(edges: GraphEdge[], fastestLengthM: number): RouteAttributes {
  const len = sumLength(edges) || 1
  const avg = (pick: (e: GraphEdge) => number) => edges.reduce((s, e) => s + pick(e) * e.lengthM, 0) / len
  return {
    noise: Math.round(clamp(100 - avg((e) => e.noise), 3, 97)),
    crowd: Math.round(clamp(100 - avg((e) => e.crowd), 3, 97)),
    greenery: Math.round(clamp(avg((e) => e.green), 3, 97)),
    // same formula as the earlier static routes: 98 for the fastest walk, minus 11 points per 10% of detour
    efficiency: Math.round(clamp(98 - (len / fastestLengthM - 1) * 110, 12, 96)),
  }
}

/** Fraction (0-1) of `a` that runs along streets shared with `b`. */
function overlapOf(a: GraphEdge[], b: GraphEdge[]): number {
  const ids = new Set(b.map((e) => e.id))
  let shared = 0
  let total = 0
  for (const e of a) {
    total += e.lengthM
    if (ids.has(e.id)) shared += e.lengthM
  }
  return total ? shared / total : 1
}
const similarity = (a: GraphEdge[], b: GraphEdge[]) => Math.max(overlapOf(a, b), overlapOf(b, a))

/* ---------- geometry and turn instructions ---------- */

const bearing = (a: [number, number], b: [number, number]) => {
  const dx = (b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180)
  const dy = b[1] - a[1]
  return (Math.atan2(dx, dy) * 180) / Math.PI
}

function assemble(from: Place, to: Place, srcM: number, dstM: number, nodes: number[], edges: GraphEdge[]) {
  const coords: [number, number][] = []
  const nodeAt: number[] = []
  const push = (p: [number, number]) => {
    const last = coords[coords.length - 1]
    if (!last || last[0] !== p[0] || last[1] !== p[1]) coords.push(p)
    return coords.length - 1
  }
  if (srcM > 6) push([from.lng, from.lat]) // short link from the pin to the nearest junction
  nodeAt.push(push(GRAPH.nodes[nodes[0]]))
  edges.forEach((e, i) => {
    const shape = e.a === nodes[i] ? e.shape : [...e.shape].reverse()
    shape.forEach(push)
    nodeAt.push(push(GRAPH.nodes[nodes[i + 1]]))
  })
  if (dstM > 6) push([to.lng, to.lat])
  return { coords, nodeAt }
}

function buildSteps(coords: [number, number][], nodes: number[], nodeAt: number[], edges: GraphEdge[]): Maneuver[] {
  const cum = [0]
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + distance(coords[i - 1], coords[i]))
  const steps: Maneuver[] = []
  let lastAt = -Infinity
  for (let i = 1; i < nodes.length - 1; i++) {
    const idx = nodeAt[i]
    let j = idx - 1
    while (j > 0 && cum[idx] - cum[j] < 10) j--
    let k = idx + 1
    while (k < coords.length - 1 && cum[k] - cum[idx] < 10) k++
    const delta = ((bearing(coords[idx], coords[k]) - bearing(coords[j], coords[idx]) + 540) % 360) - 180
    const size = Math.abs(delta)
    // a real junction needs a smaller bend to be worth announcing than a bend in a single street
    if (size < (GRAPH.adj[nodes[i]].length >= 3 ? 22 : 50)) continue
    if (cum[idx] - lastAt < 35) continue
    const side = delta > 0 ? 'right' : 'left'
    const type: ManeuverType =
      size > 165 ? 'uturn' : size > 125 ? (`sharp-${side}` as ManeuverType) : size > 55 ? side : (`slight-${side}` as ManeuverType)
    const name = edges[i].name
    steps.push({ at: idx, type, ...(name ? { name } : {}) })
    lastAt = cum[idx]
  }
  return steps
}

function toRoute(
  id: string,
  kind: Route['kind'],
  from: Place,
  to: Place,
  snaps: { srcM: number; dstM: number },
  path: PathResult,
  fastestLengthM: number,
  mood?: Mood,
): Route {
  const { coords, nodeAt } = assemble(from, to, snaps.srcM, snaps.dstM, path.nodes, path.edges)
  let distanceM = 0
  for (let i = 1; i < coords.length; i++) distanceM += distance(coords[i - 1], coords[i])
  distanceM = Math.round(distanceM)

  const len = sumLength(path.edges) || 1
  const parkLen = new Map<string, number>()
  let mainLen = 0
  for (const e of path.edges) {
    if (e.park) parkLen.set(e.park, (parkLen.get(e.park) ?? 0) + e.lengthM)
    if (MAIN_ROADS.has(e.cls)) mainLen += e.lengthM
  }
  const top = [...parkLen.entries()].sort((a, b) => b[1] - a[1])[0]
  const via = top && top[1] >= 150 && top[1] / len >= 0.2 ? top[0] : null

  return {
    id,
    kind,
    from: from.id,
    to: to.id,
    via,
    ...(mood ? { mood } : {}),
    mainRoadPct: Math.round((mainLen / len) * 100),
    distanceM,
    durationMin: Math.max(1, Math.round(distanceM / getWalkSpeed())),
    attributes: attributesOf(path.edges, fastestLengthM),
    safe: true,
    legalAccess: true,
    coords,
    steps: buildSteps(coords, path.nodes, nodeAt, path.edges),
  }
}

/* ---------- planning ---------- */

const snapCache = new Map<string, { node: number; distM: number }>()
function snap(place: Place) {
  let s = snapCache.get(place.id)
  if (!s) {
    s = nearestNode(GRAPH, place.lat, place.lng)
    snapCache.set(place.id, s)
  }
  return s
}

const run = (src: number, dst: number, w: Weights) => shortestPath(GRAPH, src, dst, (e) => edgeCost(e, w))

/**
 * Best route for a weight set that is no longer than `maxRatio` times the fastest walk. If the unconstrained
 * optimum is too long, the speed weight is raised step by step (Lagrangian relaxation) until it fits.
 */
function withinDetour(src: number, dst: number, w: Weights, maxRatio: number, fastestLengthM: number): PathResult | null {
  let weights = w
  for (let i = 0; i < 7; i++) {
    const r = run(src, dst, weights)
    if (r && sumLength(r.edges) <= fastestLengthM * maxRatio) return r
    weights = { ...w, efficiency: w.efficiency + 0.2 * 2 ** i }
  }
  return run(src, dst, STYLE_WEIGHTS.fastest)
}

const boost = (w: Weights, k: number): Weights => ({ ...w, noise: w.noise * k, crowd: w.crowd * k, greenery: w.greenery * k })

interface Planned {
  routes: Route[]
  edges: Map<string, GraphEdge[]>
  fastestLengthM: number
  src: number
  dst: number
  from: Place
  to: Place
  snaps: { srcM: number; dstM: number }
}
const planCache = new Map<string, Planned>()

/** The three fixed styles for a pair of places. They do not depend on mood, so they are cached. */
function planStyles(fromId: string, toId: string): Planned | null {
  const key = `${fromId}>${toId}@${getWalkSpeed()}`
  const hit = planCache.get(key)
  if (hit) return hit
  const from = PLACE_BY_ID[fromId]
  const to = PLACE_BY_ID[toId]
  if (!from || !to) return null
  const s = snap(from)
  const t = snap(to)
  const snaps = { srcM: s.distM, dstM: t.distM }
  const fast = run(s.node, t.node, STYLE_WEIGHTS.fastest)
  if (!fast) return null
  const fastestLengthM = sumLength(fast.edges) || 1

  const edges = new Map<string, GraphEdge[]>()
  const routes: Route[] = []
  const add = (kind: 'fastest' | 'balanced' | 'peaceful', path: PathResult) => {
    const id = `${fromId}__${toId}__${kind}`
    routes.push(toRoute(id, kind, from, to, snaps, path, fastestLengthM))
    edges.set(id, path.edges)
  }
  add('fastest', fast)

  const isNew = (r: PathResult) => [...edges.values()].every((e) => similarity(r.edges, e) < 0.9)

  // Peaceful: the quietest, greenest walk that is not absurdly long. If the first try follows the same streets
  // as the fastest walk, push the comfort weights harder (up to 2.6x) before concluding there is nothing quieter.
  for (const k of [1, 1.6, 2.6]) {
    const r = withinDetour(s.node, t.node, boost(STYLE_WEIGHTS.peaceful, k), MAX_DETOUR.peaceful, fastestLengthM)
    if (r && isNew(r)) {
      add('peaceful', r)
      break
    }
  }

  // Balanced: an in-between trade-off. Sweep from the fastest weights toward the peaceful weights and keep the first
  // route that follows different streets from both. When the network offers no such middle route, none is shown.
  const lo = STYLE_WEIGHTS.fastest
  const hi = STYLE_WEIGHTS.peaceful
  for (const t01 of [0.2, 0.35, 0.5, 0.65, 0.8]) {
    const mix = (a: number, b: number) => a + (b - a) * t01
    const w: Weights = { noise: mix(lo.noise, hi.noise), crowd: mix(lo.crowd, hi.crowd), efficiency: mix(lo.efficiency, hi.efficiency), greenery: mix(lo.greenery, hi.greenery) }
    const r = withinDetour(s.node, t.node, w, MAX_DETOUR.balanced, fastestLengthM)
    if (r && isNew(r)) {
      add('balanced', r)
      break
    }
  }
  const order = { fastest: 0, balanced: 1, peaceful: 2, tuned: 3, limit: 4 } as const
  routes.sort((a, b) => order[a.kind] - order[b.kind])
  const planned = { routes, edges, fastestLengthM, src: s.node, dst: t.node, from, to, snaps }
  planCache.set(key, planned)
  return planned
}

/**
 * The best route this engine can find for a mood. It sweeps the speed weight, scores each candidate with the
 * app's own mood score, and keeps the winner. It is returned only when it follows different streets from the
 * fixed styles AND beats all of them, so it never adds noise to the comparison.
 */
function planTuned(p: Planned, mood: Mood): { route: Route; edges: GraphEdge[] } | null {
  const w = MOOD_BY_ID[mood].weights
  let best: { path: PathResult; score: number } | null = null
  for (const k of [0.5, 1, 1.8]) {
    const r = withinDetour(p.src, p.dst, { ...w, efficiency: w.efficiency * k }, MAX_DETOUR.tuned, p.fastestLengthM)
    if (!r) continue
    const score = compatibility(attributesOf(r.edges, p.fastestLengthM), mood)
    if (!best || score > best.score) best = { path: r, score }
  }
  if (!best) return null
  const bestStyle = Math.max(...p.routes.map((r) => compatibility(r.attributes, mood)))
  const distinct = [...p.edges.values()].every((e) => similarity(best.path.edges, e) < 0.85)
  if (!distinct || best.score <= bestStyle) return null
  const route = toRoute(`${p.from.id}__${p.to.id}__tuned__${mood}`, 'tuned', p.from, p.to, p.snaps, best.path, p.fastestLengthM, mood)
  return { route, edges: best.path.edges }
}

/**
 * The most comfortable route that adds no more than `extraMin` minutes to the fastest walk.
 * Comfort here means the mood's own noise/crowd/greenery weights (a speed-first mood borrows the Peaceful ones,
 * since "quietest within a budget" is meaningless if the mood only cares about time). The comfort weights are
 * pushed harder step by step, and the candidate with the best comfort score inside the budget wins.
 */
function planLimit(p: Planned, mood: Mood, extraMin: number): { route: Route; edges: GraphEdge[] } | null {
  const mw = MOOD_BY_ID[mood].weights
  const comfortShare = mw.noise + mw.crowd + mw.greenery
  const base = comfortShare >= 0.5 ? mw : STYLE_WEIGHTS.peaceful
  const share = base.noise + base.crowd + base.greenery
  const comfort = { noise: base.noise / share, crowd: base.crowd / share, greenery: base.greenery / share }
  const budgetM = p.fastestLengthM + extraMin * getWalkSpeed()
  const ratio = budgetM / p.fastestLengthM
  const comfortOf = (a: RouteAttributes) => comfort.noise * a.noise + comfort.crowd * a.crowd + comfort.greenery * a.greenery

  let best: { path: PathResult; score: number } | null = null
  for (const k of [1, 2.5, 6]) {
    const w: Weights = { ...comfort, efficiency: 0.05 }
    const r = withinDetour(p.src, p.dst, boost(w, k), ratio, p.fastestLengthM)
    if (!r || sumLength(r.edges) > budgetM) continue
    const score = comfortOf(attributesOf(r.edges, p.fastestLengthM))
    if (!best || score > best.score) best = { path: r, score }
  }
  if (!best) return null
  const route = toRoute(`${p.from.id}__${p.to.id}__limit__${mood}__${extraMin}`, 'limit', p.from, p.to, p.snaps, best.path, p.fastestLengthM, mood)
  return { route: { ...route, limitMin: extraMin }, edges: best.path.edges }
}

/**
 * Routes between two places for a mood: the fixed styles, plus a route tuned for the mood when it adds something.
 * With `extraMin` set, routes that add more than that many minutes are dropped, and the most comfortable route
 * inside the budget is added if it follows different streets from the ones already shown.
 */
export function planRoutes(fromId: string | null, toId: string | null, mood: Mood, extraMin: number | null = null): Route[] {
  if (!fromId || !toId || fromId === toId) return []
  const planned = planStyles(fromId, toId)
  if (!planned) return []
  const tuned = planTuned(planned, mood)
  const all = tuned ? [...planned.routes, tuned.route] : planned.routes
  if (extraMin == null) return all

  const fastestMin = planned.routes[0].durationMin
  const within = all.filter((r) => r.kind === 'fastest' || r.durationMin - fastestMin <= extraMin)
  const limit = planLimit(planned, mood, extraMin)
  if (!limit) return within
  // Add it only if it follows different streets from every route that is still shown.
  const keptEdges = within.flatMap((r) => {
    const e = r === tuned?.route ? tuned.edges : planned.edges.get(r.id)
    return e ? [e] : []
  })
  const distinct = keptEdges.every((e) => similarity(limit.edges, e) < 0.9)
  return distinct ? [...within, limit.route] : within
}

import { distance } from '../utils/geo'
import type { Graph, GraphEdge } from './graph'

export type CostFn = (e: GraphEdge) => number

export interface PathResult {
  /** junction indexes from start to goal */
  nodes: number[]
  /** edges[i] joins nodes[i] and nodes[i + 1] */
  edges: GraphEdge[]
  cost: number
  /** junctions settled before the goal was reached */
  settled: number
}

/** Minimal binary min-heap keyed by number. */
class MinHeap {
  private keys: number[] = []
  private vals: number[] = []

  get size() {
    return this.keys.length
  }

  push(key: number, val: number) {
    const { keys, vals } = this
    let i = keys.length
    keys.push(key)
    vals.push(val)
    while (i > 0) {
      const p = (i - 1) >> 1
      if (keys[p] <= keys[i]) break
      ;[keys[p], keys[i]] = [keys[i], keys[p]]
      ;[vals[p], vals[i]] = [vals[i], vals[p]]
      i = p
    }
  }

  pop(): number {
    const { keys, vals } = this
    const top = vals[0]
    const lastKey = keys.pop() as number
    const lastVal = vals.pop() as number
    if (keys.length) {
      keys[0] = lastKey
      vals[0] = lastVal
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < keys.length && keys[l] < keys[m]) m = l
        if (r < keys.length && keys[r] < keys[m]) m = r
        if (m === i) break
        ;[keys[m], keys[i]] = [keys[i], keys[m]]
        ;[vals[m], vals[i]] = [vals[i], vals[m]]
        i = m
      }
    }
    return top
  }
}

/**
 * Cheapest route between two junctions for any non-negative edge cost.
 *
 * With `astar` (the default) the search is guided by a straight-line estimate to the goal, scaled by the cheapest
 * cost per metre anywhere in the graph, so it never overestimates. The answer is identical to plain Dijkstra's,
 * only fewer junctions are settled.
 */
export function shortestPath(
  g: Graph,
  src: number,
  dst: number,
  cost: CostFn,
  opts: { astar?: boolean } = {},
): PathResult | null {
  const n = g.nodes.length
  const dist = new Float64Array(n).fill(Infinity)
  const prevNode = new Int32Array(n).fill(-1)
  const prevEdge: (GraphEdge | null)[] = new Array(n).fill(null)
  const done = new Uint8Array(n)

  let h: (v: number) => number = () => 0
  if (opts.astar !== false) {
    let minRatio = Infinity
    for (const e of g.edges) minRatio = Math.min(minRatio, cost(e) / Math.max(1, e.lengthM))
    const target = g.nodes[dst]
    h = (v) => distance(g.nodes[v], target) * minRatio * 0.995
  }

  const heap = new MinHeap()
  dist[src] = 0
  heap.push(h(src), src)
  let settled = 0
  while (heap.size) {
    const u = heap.pop()
    if (done[u]) continue
    done[u] = 1
    settled++
    if (u === dst) break
    for (const { to, edge } of g.adj[u]) {
      if (done[to]) continue
      const nd = dist[u] + cost(edge)
      if (nd < dist[to]) {
        dist[to] = nd
        prevNode[to] = u
        prevEdge[to] = edge
        heap.push(nd + h(to), to)
      }
    }
  }
  if (!done[dst]) return null

  const nodes = [dst]
  const edges: GraphEdge[] = []
  for (let v = dst; v !== src; v = prevNode[v]) {
    edges.push(prevEdge[v] as GraphEdge)
    nodes.push(prevNode[v])
  }
  return { nodes: nodes.reverse(), edges: edges.reverse(), cost: dist[dst], settled }
}

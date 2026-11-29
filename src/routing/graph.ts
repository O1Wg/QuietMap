import raw from '../data/graph.generated.json'
import { distance } from '../utils/geo'

/** One street segment between two junctions. Comfort levels are SIMULATED (see scripts/generate-graph.mjs). */
export interface GraphEdge {
  id: number
  a: number
  b: number
  lengthM: number
  /** OpenStreetMap highway class, e.g. residential, secondary, footway */
  cls: string
  /** 0-100, how loud the street is (higher is worse) */
  noise: number
  /** 0-100, how busy with people and traffic (higher is worse) */
  crowd: number
  /** 0-100, how green the street is (higher is better) */
  green: number
  /** street name when it is plain ASCII, else '' */
  name: string
  /** named green area the street runs through, if any */
  park: string | null
  /** inner shape points [lng, lat], ordered from a to b (the end junctions are not included) */
  shape: [number, number][]
}

export interface Neighbor {
  to: number
  edge: GraphEdge
}

export interface Graph {
  /** [lng, lat] per junction */
  nodes: [number, number][]
  edges: GraphEdge[]
  adj: Neighbor[][]
}

type RawEdge = [number, number, number, number, number, number, number, number, number, number[]]
interface RawGraph {
  classes: string[]
  names: string[]
  parks: string[]
  nodes: [number, number][]
  edges: RawEdge[]
}

export function decodeGraph(r: RawGraph): Graph {
  const nodes = r.nodes
  const edges: GraphEdge[] = r.edges.map(([a, b, lengthM, cls, noise, crowd, green, name, park, deltas], id) => {
    const shape: [number, number][] = []
    let lng = nodes[a][0]
    let lat = nodes[a][1]
    for (let i = 0; i < deltas.length; i += 2) {
      lng += deltas[i] / 1e5
      lat += deltas[i + 1] / 1e5
      shape.push([Math.round(lng * 1e5) / 1e5, Math.round(lat * 1e5) / 1e5])
    }
    return { id, a, b, lengthM, cls: r.classes[cls], noise, crowd, green, name: r.names[name], park: park >= 0 ? r.parks[park] : null, shape }
  })
  const adj: Neighbor[][] = nodes.map(() => [])
  for (const e of edges) {
    adj[e.a].push({ to: e.b, edge: e })
    adj[e.b].push({ to: e.a, edge: e })
  }
  return { nodes, edges, adj }
}

/** The walking network of Al Malaz, decoded once when the app loads. */
export const GRAPH: Graph = decodeGraph(raw as unknown as RawGraph)

/** Nearest junction to a point, with the straight-line distance in metres. */
export function nearestNode(g: Graph, lat: number, lng: number): { node: number; distM: number } {
  let best = 0
  let bestD = Infinity
  for (let i = 0; i < g.nodes.length; i++) {
    const d = distance(g.nodes[i], [lng, lat])
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  return { node: best, distM: bestD }
}

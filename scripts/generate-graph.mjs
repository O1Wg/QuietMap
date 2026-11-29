/**
 * DEV-TIME ONLY. Generates src/data/graph.generated.json: the walking network of Al Malaz as a graph.
 *
 * Fetches walkable ways, green areas and trees once from the public OpenStreetMap Overpass API, splits the
 * ways at junctions into edges, and attaches SIMULATED comfort levels to every edge:
 *
 *   noise   0-100, how loud the street is   (from road class, speed limit, lanes, nearby hospital, greenery)
 *   crowd   0-100, how busy with people     (from road class and distance to the metro station, zoo, hospital)
 *   green   0-100, how green the street is  (share of the street inside parks/grass/woodland, plus nearby trees)
 *
 * These are demonstration estimates derived from map data, not measurements. The app itself never calls
 * Overpass: it reads the JSON produced here and runs A* on it in the browser (src/routing).
 *
 * Usage: node scripts/generate-graph.mjs      (needs internet the first time; responses are cached in
 *                                              scripts/.overpass-cache.json)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, '..', 'src', 'data', 'graph.generated.json')
const CACHE_FILE = join(HERE, '.overpass-cache.json')
const ENDPOINT = 'https://overpass-api.de/api/interpreter'
const BBOX = '24.6545,46.7200,24.6820,46.7500' // south, west, north, east: Al Malaz plus a margin around the demo places

// Same anchor points as src/data/places.ts (used only to bump crowd levels near busy places).
const BUSY_PLACES = [
  { id: 'metro', lat: 24.66041, lng: 46.74455, bump: 28, radius: 150 },
  { id: 'zoo', lat: 24.67677, lng: 46.73736, bump: 20, radius: 260 },
  { id: 'hospital', lat: 24.6713, lng: 46.73308, bump: 14, radius: 130 },
]
// Same approximate green areas as the previous route generator; used only where OSM has no park polygon.
const GREEN_CIRCLES = [
  { name: 'King Abdullah Park', lat: 24.66654, lng: 46.73685, r: 320 },
  { name: 'Malaz Zoo', lat: 24.67677, lng: 46.73736, r: 330 },
  { name: 'Kuwait Roundabout Garden', lat: 24.66621, lng: 46.72823, r: 110 },
]

const WALKABLE = new Set([
  'pedestrian', 'footway', 'path', 'cycleway', 'track', 'living_street', 'service', 'residential',
  'unclassified', 'tertiary', 'secondary', 'primary', 'trunk', 'corridor',
])
const CLASS_NOISE = {
  pedestrian: 20, footway: 22, path: 16, cycleway: 24, track: 20, corridor: 20, living_street: 26, service: 32,
  residential: 40, unclassified: 46, tertiary: 60, secondary: 74, primary: 84, trunk: 92,
}
const CLASS_CROWD = {
  pedestrian: 45, footway: 30, path: 18, cycleway: 22, track: 12, corridor: 30, living_street: 26, service: 24,
  residential: 34, unclassified: 38, tertiary: 52, secondary: 64, primary: 72, trunk: 78,
}
const CAR_CLASSES = new Set(['tertiary', 'secondary', 'primary', 'trunk', 'unclassified'])

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const cache = existsSync(CACHE_FILE) ? JSON.parse(readFileSync(CACHE_FILE, 'utf8')) : {}

async function overpass(label, body) {
  const query = `[out:json][timeout:120];${body}`
  if (cache[query]) return cache[query]
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'User-Agent': 'osm-graph-dev/0.1', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query),
      })
      const text = await res.text()
      if (res.ok && text.startsWith('{')) {
        cache[query] = JSON.parse(text)
        writeFileSync(CACHE_FILE, JSON.stringify(cache))
        console.log(`  ${label}: ok`)
        return cache[query]
      }
      console.log(`  ${label}: HTTP ${res.status}, retrying (${attempt}/8)`)
    } catch (err) {
      console.log(`  ${label}: ${err.message}, retrying (${attempt}/8)`)
    }
    await sleep(4000 * attempt)
  }
  throw new Error(`Overpass query failed: ${label}`)
}

/* ---------- geometry helpers ---------- */
const R = 6371000
const rad = (d) => (d * Math.PI) / 180
function hav(a, b) {
  const dLat = rad(b[1] - a[1])
  const dLng = rad(b[0] - a[0])
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}
const lengthOf = (c) => c.reduce((s, p, i) => (i ? s + hav(c[i - 1], p) : 0), 0)
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const KX = Math.cos(rad(24.67)) * 111320
const KY = 110574
const xy = (p) => [p[0] * KX, p[1] * KY]

function simplify(pts, tol) {
  const P = pts.map(xy)
  const keep = new Set([0, pts.length - 1])
  const dp = (s, e) => {
    let max = 0, mi = -1
    const [x1, y1] = P[s], [x2, y2] = P[e]
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs(dy * P[i][0] - dx * P[i][1] + x2 * y1 - y2 * x1) / len
      if (d > max) { max = d; mi = i }
    }
    if (max > tol && mi > 0) { keep.add(mi); dp(s, mi); dp(mi, e) }
  }
  dp(0, pts.length - 1)
  return [...keep].sort((a, b) => a - b).map((i) => pts[i])
}

function pointInPoly(pt, poly) {
  let inside = false
  for (let i = 0, j = poly.ring.length - 1; i < poly.ring.length; j = i++) {
    const [xi, yi] = poly.ring[i], [xj, yj] = poly.ring[j]
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
function samplePoints(pts, step = 12) {
  const out = []
  for (let i = 1; i < pts.length; i++) {
    const seg = hav(pts[i - 1], pts[i])
    const n = Math.max(1, Math.round(seg / step))
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n
      out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t])
    }
  }
  return out.length ? out : [pts[0]]
}
const asciiName = (tags) => {
  const n = tags['name:en'] || tags.name || ''
  return /^[\x20-\x7e]+$/.test(n) ? n : ''
}

async function main() {
  console.log('Fetching OpenStreetMap data (Overpass)...')
  const waysRes = await overpass(
    'walkable ways',
    `way["highway"~"^(${[...WALKABLE].join('|')})$"](${BBOX});out geom;`,
  )
  const greenRes = await overpass(
    'green areas',
    `(way["leisure"~"^(park|garden|nature_reserve)$"](${BBOX});way["landuse"~"^(grass|forest|recreation_ground|village_green|meadow)$"](${BBOX});way["natural"~"^(wood|scrub|grassland)$"](${BBOX}););out geom;`,
  )
  const treesRes = await overpass('trees', `node["natural"="tree"](${BBOX});out skel;`)

  /* ---------- green polygons and trees ---------- */
  const polys = greenRes.elements
    .filter((e) => e.type === 'way' && e.geometry && e.geometry.length > 3)
    .map((e) => {
      const ring = e.geometry.map((g) => [g.lon, g.lat])
      const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1])
      return { ring, name: asciiName(e.tags || {}), minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) }
    })
  const trees = treesRes.elements.filter((e) => e.type === 'node').map((e) => [e.lon, e.lat])
  console.log(`  ${polys.length} green polygons (${polys.filter((p) => p.name).length} named), ${trees.length} trees`)
  // coarse grid so tree lookups stay fast
  const CELL = 0.0003
  const treeGrid = new Map()
  for (const t of trees) {
    const k = `${Math.floor(t[0] / CELL)},${Math.floor(t[1] / CELL)}`
    if (!treeGrid.has(k)) treeGrid.set(k, [])
    treeGrid.get(k).push(t)
  }
  const treesNear = (p, m) => {
    let n = 0
    const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL)
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const t of treeGrid.get(`${cx + dx},${cy + dy}`) ?? []) if (hav(p, t) <= m) n++
    }
    return n
  }
  const greenAt = (p) => {
    for (const poly of polys) {
      if (p[0] < poly.minX || p[0] > poly.maxX || p[1] < poly.minY || p[1] > poly.maxY) continue
      if (pointInPoly(p, poly)) return { poly: 1, name: poly.name }
    }
    for (const c of GREEN_CIRCLES) if (hav(p, [c.lng, c.lat]) <= c.r) return { poly: 0.6, name: c.name }
    return null
  }

  /* ---------- split ways into edges at junctions ---------- */
  const ways = waysRes.elements.filter((e) => {
    if (e.type !== 'way' || !e.geometry || !e.nodes || e.nodes.length < 2) return false
    const t = e.tags || {}
    if (!WALKABLE.has(t.highway)) return false
    if (t.area === 'yes') return false
    if (t.foot === 'no' || t.foot === 'private') return false
    if ((t.access === 'no' || t.access === 'private') && t.foot !== 'yes') return false
    if (['parking_aisle', 'driveway', 'drive-through'].includes(t.service)) return false
    if (t.tunnel && t.tunnel !== 'no' && CAR_CLASSES.has(t.highway) && t.foot !== 'yes') return false
    return true
  })
  const use = new Map()
  for (const w of ways) for (const id of w.nodes) use.set(id, (use.get(id) ?? 0) + 1)
  const coordOf = new Map()
  for (const w of ways) w.nodes.forEach((id, i) => coordOf.set(id, [w.geometry[i].lon, w.geometry[i].lat]))

  const raw = [] // {a, b (osm ids), pts, tags}
  for (const w of ways) {
    let start = 0
    for (let i = 1; i < w.nodes.length; i++) {
      const last = i === w.nodes.length - 1
      if (last || use.get(w.nodes[i]) > 1) {
        const pts = w.geometry.slice(start, i + 1).map((g) => [g.lon, g.lat])
        if (w.nodes[start] !== w.nodes[i] && pts.length >= 2) raw.push({ a: w.nodes[start], b: w.nodes[i], pts, tags: w.tags })
        start = i
      }
    }
  }

  /* ---------- keep the largest connected component ---------- */
  const parent = new Map()
  const find = (x) => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x) } return x }
  for (const e of raw) { if (!parent.has(e.a)) parent.set(e.a, e.a); if (!parent.has(e.b)) parent.set(e.b, e.b) }
  for (const e of raw) parent.set(find(e.a), find(e.b))
  const sizes = new Map()
  for (const id of parent.keys()) sizes.set(find(id), (sizes.get(find(id)) ?? 0) + 1)
  const main = [...sizes.entries()].sort((a, b) => b[1] - a[1])[0][0]
  const edgesRaw = raw.filter((e) => find(e.a) === main)
  const index = new Map()
  const nodes = []
  const nodeIdx = (id) => {
    if (!index.has(id)) { index.set(id, nodes.length); nodes.push(coordOf.get(id)) }
    return index.get(id)
  }

  /* ---------- attributes per edge ---------- */
  const classes = []
  const names = ['']
  const parks = []
  const classIdx = (c) => { let i = classes.indexOf(c); if (i < 0) { i = classes.length; classes.push(c) } return i }
  const nameIdx = (n) => { if (!n) return 0; let i = names.indexOf(n); if (i < 0) { i = names.length; names.push(n) } return i }
  const parkIdx = (n) => { if (!n) return -1; let i = parks.indexOf(n); if (i < 0) { i = parks.length; parks.push(n) } return i }

  const edges = edgesRaw.map((e) => {
    const t = e.tags
    const cls = t.highway
    const lenM = lengthOf(e.pts)
    const samples = samplePoints(e.pts)
    let inGreen = 0, treeHits = 0
    const parkLen = new Map()
    for (const s of samples) {
      const g = greenAt(s)
      if (g) { inGreen += g.poly; if (g.name) parkLen.set(g.name, (parkLen.get(g.name) ?? 0) + 1) }
      treeHits += treesNear(s, 14)
    }
    const fracGreen = inGreen / samples.length
    const treesPer100 = (treeHits / samples.length) * (100 / 12) * 0.25 // each tree is counted by several nearby samples
    const classBonus = ['path', 'footway', 'pedestrian', 'cycleway', 'track'].includes(cls) ? 4 : 0
    const green = clamp(Math.round(14 + 70 * fracGreen + Math.min(18, treesPer100 * 3) + classBonus), 8, 96)

    const mid = samples[Math.floor(samples.length / 2)]
    const speed = parseInt(t.maxspeed ?? '', 10)
    const lanes = parseInt(t.lanes ?? '', 10)
    const nearHospital = hav(mid, [BUSY_PLACES[2].lng, BUSY_PLACES[2].lat]) <= 150 ? 6 : 0
    const noise = clamp(
      Math.round((CLASS_NOISE[cls] ?? 40) + (speed >= 60 ? 6 : 0) + (lanes >= 3 ? 4 : 0) + nearHospital - 0.12 * (green - 30)),
      8, 97,
    )
    let crowd = CLASS_CROWD[cls] ?? 34
    for (const p of BUSY_PLACES) crowd += p.bump * Math.max(0, 1 - hav(mid, [p.lng, p.lat]) / p.radius)
    if (fracGreen >= 0.5) crowd -= 6
    crowd = clamp(Math.round(crowd), 5, 95)

    let park = null, best = 0
    for (const [n, c] of parkLen) if (c > best) { best = c; park = n }
    if (best / samples.length < 0.4) park = null

    // inner geometry as integer deltas (1e-5 degrees ~ 1 m), endpoints are the nodes themselves
    const inner = simplify(e.pts, 2.5).slice(1, -1)
    const geom = []
    let prev = e.pts[0]
    for (const p of inner) {
      geom.push(Math.round((p[0] - prev[0]) * 1e5), Math.round((p[1] - prev[1]) * 1e5))
      prev = [prev[0] + Math.round((p[0] - prev[0]) * 1e5) / 1e5, prev[1] + Math.round((p[1] - prev[1]) * 1e5) / 1e5]
    }
    return [nodeIdx(e.a), nodeIdx(e.b), Math.round(lenM), classIdx(cls), noise, crowd, green, nameIdx(asciiName(t)), parkIdx(park), geom]
  })

  const round5 = (p) => [Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]
  const out = {
    generatedAt: new Date().toISOString().slice(0, 10),
    source: 'OpenStreetMap contributors (ODbL), fetched via the Overpass API',
    classes,
    names,
    parks,
    nodes: nodes.map(round5),
    edges,
  }
  writeFileSync(OUT, JSON.stringify(out))
  const km = edges.reduce((s, e) => s + e[2], 0) / 1000
  console.log(`\nWrote ${nodes.length} junctions, ${edges.length} street segments (${km.toFixed(0)} km) -> ${OUT}`)
  console.log(`  dropped ${raw.length - edgesRaw.length} segments outside the main connected network`)
  const byClass = {}
  edges.forEach((e) => { byClass[classes[e[3]]] = (byClass[classes[e[3]]] ?? 0) + e[2] })
  console.log('  km by class:', Object.entries(byClass).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}`).join(', '))
  console.log('  parks seen:', parks.join(', ') || 'none')
}

main()

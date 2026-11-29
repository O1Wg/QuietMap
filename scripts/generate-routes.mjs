/**
 * DEV-TIME ONLY. Generates src/data/routes.generated.json.
 *
 * Fetches pedestrian geometry once from a public OpenStreetMap routing server so the
 * demonstration polylines follow real walkable ways in Al Malaz, Riyadh. The app itself
 * never calls a routing service: it only reads the JSON produced here.
 *
 * Noise / crowd / greenery values are SIMULATED (derived from geometry proximity to parks plus
 * a deterministic per-route variation). They are demonstration data, not measurements.
 *
 * Usage: node scripts/generate-routes.mjs
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'routes.generated.json')
const ENDPOINT = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving'
const WALK_M_PER_MIN = 75 // 4.5 km/h

const PLACES = {
  metro: { name: 'Al Malaz Metro Station', lat: 24.66041, lng: 46.74455 },
  kap: { name: 'King Abdullah Park', lat: 24.66654, lng: 46.73685 },
  zoo: { name: 'Malaz Zoo', lat: 24.67677, lng: 46.73736 },
  kuwait: { name: 'Kuwait Roundabout Garden', lat: 24.66621, lng: 46.72823 },
  hospital: { name: 'Alam El Teb Hospital', lat: 24.6713, lng: 46.73308 },
}

// Approximate green areas used only to estimate how "green" a path is.
const GREEN = [
  { id: 'kap', name: 'King Abdullah Park', lat: 24.66654, lng: 46.73685, r: 320, crowd: 0 },
  { id: 'zoo', name: 'Malaz Zoo', lat: 24.67677, lng: 46.73736, r: 330, crowd: 12 },
  { id: 'kuwait', name: 'Kuwait Roundabout Garden', lat: 24.66621, lng: 46.72823, r: 110, crowd: 0 },
]

const CACHE_FILE = join(dirname(fileURLToPath(import.meta.url)), '.osrm-cache.json')
const cache = existsSync(CACHE_FILE) ? JSON.parse(readFileSync(CACHE_FILE, 'utf8')) : {}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const R = 6371000
const rad = (d) => (d * Math.PI) / 180
function hav(a, b) {
  const dLat = rad(b[1] - a[1])
  const dLng = rad(b[0] - a[0])
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}
const lengthOf = (c) => c.reduce((s, p, i) => (i ? s + hav(c[i - 1], p) : 0), 0)

// deterministic pseudo random 0..1 from a string
function rnd(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 10000) / 10000
}
const clamp = (v, lo = 8, hi = 97) => Math.max(lo, Math.min(hi, Math.round(v)))

async function osrm(points) {
  const coords = points.map((p) => `${p.lng},${p.lat}`).join(';')
  const url = `${ENDPOINT}/${coords}?overview=full&geometries=geojson&steps=true`
  if (cache[url]) return cache[url]
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'quietmap-hackathon-dev/0.1' } })
      if (res.ok) {
        const j = await res.json()
        if (j.code === 'Ok' && j.routes?.[0]) {
          cache[url] = j.routes[0]
          writeFileSync(CACHE_FILE, JSON.stringify(cache))
          return j.routes[0]
        }
      }
    } catch {
      /* retry */
    }
    await sleep(800 * (attempt + 1))
  }
  return null
}

function greenFraction(coords) {
  // sample along the path every ~15 m and test distance to green centres
  let within = 0
  let total = 0
  let crowdPenalty = 0
  const hit = new Set()
  for (let i = 1; i < coords.length; i++) {
    const seg = hav(coords[i - 1], coords[i])
    const n = Math.max(1, Math.round(seg / 15))
    for (let k = 0; k < n; k++) {
      const t = k / n
      const p = [
        coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
        coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t,
      ]
      total++
      for (const g of GREEN) {
        if (hav(p, [g.lng, g.lat]) <= g.r) {
          within++
          hit.add(g.id)
          break
        }
      }
    }
  }
  for (const id of hit) crowdPenalty += GREEN.find((g) => g.id === id).crowd
  return { frac: total ? within / total : 0, crowdPenalty, hit: [...hit] }
}

// fraction of A's samples that lie within `tol` metres of polyline B (similarity measure)
function overlap(a, b, tol = 35) {
  let near = 0
  let total = 0
  for (let i = 0; i < a.length; i += 2) {
    total++
    for (let j = 0; j < b.length; j++) {
      if (hav(a[i], b[j]) <= tol) {
        near++
        break
      }
    }
  }
  return total ? near / total : 1
}

function simplify(coords, keep, tol = 2.5) {
  // Douglas-Peucker in metres with forced indices
  const idx = new Set([0, coords.length - 1, ...keep])
  const xy = coords.map((c) => [(c[0] * Math.cos(rad(24.67)) * 111320), c[1] * 110574])
  function dp(s, e) {
    let max = 0
    let mi = -1
    const [x1, y1] = xy[s]
    const [x2, y2] = xy[e]
    const dx = x2 - x1
    const dy = y2 - y1
    const len = Math.hypot(dx, dy) || 1
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs(dy * xy[i][0] - dx * xy[i][1] + x2 * y1 - y2 * x1) / len
      if (d > max) {
        max = d
        mi = i
      }
    }
    if (max > tol && mi > 0) {
      idx.add(mi)
      dp(s, mi)
      dp(mi, e)
    }
  }
  const forced = [...idx].sort((a, b) => a - b)
  for (let i = 0; i < forced.length - 1; i++) dp(forced[i], forced[i + 1])
  const out = [...idx].sort((a, b) => a - b)
  const remap = new Map(out.map((old, n) => [old, n]))
  return { coords: out.map((i) => coords[i]), remap }
}

const MOD = {
  'sharp left': 'sharp-left',
  left: 'left',
  'slight left': 'slight-left',
  straight: 'straight',
  'slight right': 'slight-right',
  right: 'right',
  'sharp right': 'sharp-right',
  uturn: 'uturn',
}

function buildSteps(osrmRoute, coords) {
  // map each maneuver location to the nearest vertex
  const nearest = (loc) => {
    let bi = 0
    let bd = Infinity
    for (let i = 0; i < coords.length; i++) {
      const d = hav(coords[i], loc)
      if (d < bd) {
        bd = d
        bi = i
      }
    }
    return bi
  }
  const raw = []
  const legs = osrmRoute.legs
  legs.forEach((leg, li) => {
    leg.steps.forEach((s) => {
      const t = s.maneuver.type
      if (t === 'depart' || t === 'arrive') return
      const type = MOD[s.maneuver.modifier] ?? 'straight'
      if (type === 'straight' && (t === 'new name' || t === 'continue')) return
      raw.push({ at: nearest(s.maneuver.location), type, name: /^[\x20-\x7e]+$/.test(s.name || '') ? s.name : '' })
    })
  })
  raw.sort((a, b) => a.at - b.at)
  // merge maneuvers closer than ~35 m so the instruction list stays calm
  const merged = []
  let lastDist = -999
  const cum = [0]
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + hav(coords[i - 1], coords[i]))
  for (const m of raw) {
    const d = cum[m.at]
    if (m.at === 0 || m.at === coords.length - 1) continue
    if (d - lastDist < 35) continue
    merged.push(m)
    lastDist = d
  }
  return merged
}

/** Build the final route record (geometry, steps and simulated attributes). */
function buildRoute(from, to, kind, e, dLen) {
  const steps = buildSteps(e.r, e.coords)
  const simp = simplify(e.coords, steps.map((s) => s.at))
  const coords = simp.coords.map((p) => [+p[0].toFixed(5), +p[1].toFixed(5)])
  const mappedSteps = steps.map((s) => ({ at: simp.remap.get(s.at), type: s.type, ...(s.name ? { name: s.name } : {}) }))
  const distanceM = Math.round(lengthOf(coords))
  const ratio = e.len / dLen
  // Symmetric seed so A->B and B->A get identical simulated attributes.
  const pair = [from, to].sort().join('~')
  const seed = `${pair}:${kind}`
  const j = (k, amp) => (rnd(seed + k) - 0.5) * amp
  // Simulated attribute profiles. Each route has a different strength so that different
  // moods favour different routes:
  //   fastest  - best efficiency, weakest comfort
  //   balanced - quiet side streets: good noise + crowd comfort, small detour
  //   peaceful - greenest and quietest, but parks can be busier and the detour is longest
  const BASE = { fastest: { n: 32, c: 36 }, balanced: { n: 66, c: 80 }, peaceful: { n: 86, c: 52 } }
  const g = greenFraction(e.coords)
  const efficiency = clamp(98 - (ratio - 1) * 110, 12, 96)
  const greenery = clamp(16 + g.frac * 95 + (kind === 'peaceful' ? 6 : 0) + j('g', 8), 12, 96)
  const noise = clamp(BASE[kind].n + (greenery - 50) * 0.1 + j('n', 8), 18, 95)
  const crowd = clamp(BASE[kind].c - g.crowdPenalty + (kind === 'peaceful' ? (greenery - 60) * 0.06 : 0) + j('c', 8), 18, 95)
  return {
    id: `${from}__${to}__${kind}`,
    kind,
    from,
    to,
    via: e.label ?? null,
    distanceM,
    durationMin: Math.max(1, Math.round(distanceM / WALK_M_PER_MIN)),
    attributes: { noise, crowd, efficiency, greenery },
    safe: true,
    legalAccess: true,
    coords,
    steps: mappedSteps,
  }
}

/** Keep the story coherent within one pair of locations. */
function harmonise(built) {
  const F = built.find((r) => r.kind === 'fastest')?.attributes
  const Bal = built.find((r) => r.kind === 'balanced')?.attributes
  const P = built.find((r) => r.kind === 'peaceful')?.attributes
  if (F && Bal) {
    Bal.noise = clamp(Math.max(Bal.noise, F.noise + 18), 18, 95)
    Bal.crowd = clamp(Math.max(Bal.crowd, F.crowd + 18), 18, 95)
  }
  if (F && P) {
    P.greenery = clamp(Math.max(P.greenery, F.greenery + 6), 12, 96)
    P.crowd = clamp(Math.max(P.crowd, F.crowd + 14), 18, 95)
    P.noise = clamp(Math.max(P.noise, F.noise + 28, Bal ? Bal.noise + 8 : 0), 18, 95)
  }
  if (Bal && P) P.greenery = clamp(Math.max(P.greenery, Bal.greenery + 4), 12, 96)
}

async function candidatesFor(from, to, direct, dLen) {
  const A = PLACES[from]
  const B = PLACES[to]
  const dCoords = direct.geometry.coordinates
  // candidate via points: green centres + perpendicular offsets of the midpoint
  const cands = []
  for (const g of GREEN) {
    if (g.id === from || g.id === to) continue
    cands.push({ label: g.name, via: [{ lat: g.lat, lng: g.lng }] })
  }
  const mid = { lat: (A.lat + B.lat) / 2, lng: (A.lng + B.lng) / 2 }
  const vx = B.lng - A.lng
  const vy = B.lat - A.lat
  const norm = Math.hypot(vx, vy) || 1
  for (const mag of [0.0012, 0.0022, 0.0035, 0.005]) {
    for (const sign of [-1, 1]) {
      cands.push({ label: null, via: [{ lat: mid.lat + (vx / norm) * mag * sign, lng: mid.lng - (vy / norm) * mag * sign }] })
    }
  }
  // pass through a park and then bias toward the destination
  for (const g of GREEN) {
    if (g.id === from || g.id === to) continue
    const m2 = { lat: (g.lat + B.lat) / 2, lng: (g.lng + B.lng) / 2 }
    cands.push({ label: g.name, via: [{ lat: g.lat, lng: g.lng }, m2] })
  }
  const evaluated = []
  for (const c of cands) {
    const r = await osrm([A, ...c.via, B])
    await sleep(250)
    if (!r) continue
    const coords = r.geometry.coordinates
    const len = lengthOf(coords)
    const g = greenFraction(coords)
    evaluated.push({ label: c.label, via: c.via, r, coords, len, g, ratio: len / dLen, sim: overlap(coords, dCoords) })
  }
  return evaluated
}

function pickRoutes(evaluated) {
  // Peaceful: greenest path with a sensible detour (<= 1.6x), visibly different from fastest.
  // Greenery is rewarded, detours beyond ~1.25x are penalised.
  const score = (e) => e.g.frac - Math.max(0, e.ratio - 1.25) * 1.4
  const okP = evaluated.filter((e) => e.ratio <= 1.6 && e.ratio >= 1.05 && e.sim < 0.9).sort((a, b) => score(b) - score(a))
  let peaceful = okP[0]
  if (!peaceful) {
    peaceful = evaluated.filter((e) => e.sim < 0.95 && e.ratio >= 1.03).sort((a, b) => a.ratio - b.ratio)[0]
  }
  // Balanced: modest detour along quieter streets, distinct from both fastest and peaceful.
  const distinct = (e, lim) => e.sim < lim && (!peaceful || overlap(e.coords, peaceful.coords) < lim)
  let okB = evaluated.filter((e) => e !== peaceful && e.ratio >= 1.04 && e.ratio <= 1.35 && distinct(e, 0.88))
  okB.sort((a, b) => Math.abs(a.ratio - 1.13) - Math.abs(b.ratio - 1.13))
  let balanced = okB[0]
  if (!balanced) {
    okB = evaluated.filter((e) => e !== peaceful && e.ratio >= 1.02 && distinct(e, 0.97))
    okB.sort((a, b) => a.ratio - b.ratio)
    balanced = okB[0]
  }
  return { balanced, peaceful }
}

async function main() {
  const ids = Object.keys(PLACES)
  const routes = []
  const chosen = {} // forward picks, re-used (reversed) for the opposite direction

  for (const from of ids) {
    for (const to of ids) {
      if (from === to) continue
      const A = PLACES[from]
      const B = PLACES[to]
      const mirrored = ids.indexOf(from) > ids.indexOf(to)
      process.stdout.write(`${from} -> ${to} ${mirrored ? '(mirrored) ' : ''}`)

      const direct = await osrm([A, B])
      await sleep(250)
      if (!direct) {
        console.log('FAILED direct')
        continue
      }
      const dLen = lengthOf(direct.geometry.coordinates)
      const built = [
        buildRoute(from, to, 'fastest', { r: direct, coords: direct.geometry.coordinates, len: dLen, label: null }, dLen),
      ]

      if (!mirrored) {
        const evaluated = await candidatesFor(from, to, direct, dLen)
        const { balanced, peaceful } = pickRoutes(evaluated)
        chosen[`${from}>${to}`] = { balanced, peaceful }
        for (const [kind, e] of [['balanced', balanced], ['peaceful', peaceful]]) {
          if (e) built.push(buildRoute(from, to, kind, e, dLen))
        }
      } else {
        // same waypoints as the forward direction, travelled the other way
        const fwd = chosen[`${to}>${from}`] ?? {}
        for (const kind of ['balanced', 'peaceful']) {
          const e = fwd[kind]
          if (!e) continue
          const r = await osrm([A, ...[...e.via].reverse(), B])
          await sleep(250)
          if (!r) continue
          const coords = r.geometry.coordinates
          built.push(buildRoute(from, to, kind, { r, coords, len: lengthOf(coords), label: e.label }, dLen))
        }
      }
      harmonise(built)
      console.log(built.map((r) => `${r.kind[0]}:${r.distanceM}m`).join(' '))
      routes.push(...built)
    }
  }
  const out = { generatedAt: new Date().toISOString().slice(0, 10), places: PLACES, routes }
  writeFileSync(OUT, JSON.stringify(out))
  console.log(`\nWrote ${routes.length} routes -> ${OUT}`)
}

main()

/**
 * DEV-TIME ONLY. Generates the animated README artwork in docs/brand/*.svg.
 *
 * The pictures are drawn from the app's own data, not invented: the streets are the real Al Malaz walking
 * network (src/data/graph.generated.json), and the routes are the ones the routing engine (src/routing) returns for
 * Al Malaz Metro Station -> Malaz Zoo. Noise levels are the same SIMULATED values the app uses.
 *
 * The SVGs animate with plain CSS and SMIL, so they play inside a README <img> with no scripts, and they stand still
 * for readers who prefer reduced motion. Lora is embedded so headings match the app.
 *
 * Usage: node scripts/build-readme-art.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'docs', 'brand')
mkdirSync(OUT, { recursive: true })

/* ---------- brand tokens (same values as src/styles/index.css) ---------- */
const C = {
  forest: '#243D31', forestSoft: '#34543F', sage: '#87A98C', sageInk: '#4A7656', mist: '#DDE5D8', ivory: '#F5F3E9',
  paper: '#FBFAF4', sand: '#CBAD85', sandInk: '#8A6A3C', quiet: '#8293AD', quietInk: '#52668A', muted: '#5A6B5F',
  line: '#D9D9C9', fast: '#52668A', calm: '#2E5E43', loud: '#B2512B',
}
const SERIF = "Lora, Georgia, 'Times New Roman', serif"
const SANS = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
const loraB64 = readFileSync(join(ROOT, 'node_modules/@fontsource-variable/lora/files/lora-latin-wght-normal.woff2')).toString('base64')
const FONT_CSS = `@font-face{font-family:Lora;font-weight:400 700;font-style:normal;src:url(data:font/woff2;base64,${loraB64}) format('woff2')}`
const REDUCE = '@media (prefers-reduced-motion: reduce){*{animation:none!important}}'

/* ---------- small helpers ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const r1 = (n) => Math.round(n * 10) / 10
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function mix(stops, v) {
  // stops: [[value, '#rrggbb'], ...] ascending
  if (v <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [a, ca] = stops[i - 1]
      const [b, cb] = stops[i]
      const t = (v - a) / (b - a)
      const A = hex2rgb(ca), B = hex2rgb(cb)
      return '#' + A.map((x, k) => Math.round(x + (B[k] - x) * t).toString(16).padStart(2, '0')).join('')
    }
  }
  return stops[stops.length - 1][1]
}
const NOISE_RAMP = [[15, '#B9CFB5'], [40, '#D9CDA6'], [60, '#CBAD85'], [80, '#B9703F'], [95, '#9A4A25']]
const ROAD_W = { primary: 4.4, secondary: 3.6, tertiary: 2.7, unclassified: 2.1, residential: 1.6, service: 1.2, footway: 1.2, path: 1.2, track: 1.2 }

/** Keyframes that keep an element visible for [a, b) percent of the loop and hidden otherwise. */
function windowKF(name, a, b) {
  const s = []
  if (a > 0) s.push(`0%,${a - 1}%{opacity:0}${a + 1}%`)
  else s.push('0%')
  s[s.length - 1] += '{opacity:1}'
  if (b < 100) s.push(`${b - 1}%{opacity:1}${b + 1}%,100%{opacity:0}`)
  else s.push('100%{opacity:1}')
  return `@keyframes ${name}{${s.join('')}}`
}
const css = (...parts) => parts.join('\n')

/* ---------- real data: streets and routes from the app ---------- */
// The app modules expect a browser (the i18n module sets the page language on import). Give them a minimal,
// English one so the pictures are labelled the same way every time.
const memory = new Map()
globalThis.window ??= {
  location: { search: '?lang=en', href: 'http://localhost/' },
  localStorage: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) },
}
globalThis.document ??= { documentElement: {}, title: '' }

const server = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' })
const { GRAPH, nearestNode } = await server.ssrLoadModule('/src/routing/graph.ts')
const { planRoutes } = await server.ssrLoadModule('/src/routing/planner.ts')
const { edgeCost } = await server.ssrLoadModule('/src/routing/cost.ts')
const { MOOD_BY_ID } = await server.ssrLoadModule('/src/data/moods.ts')
const { PLACE_BY_ID } = await server.ssrLoadModule('/src/data/places.ts')

const routes = planRoutes('metro', 'zoo', 'peaceful')
const fastest = routes.find((r) => r.kind === 'fastest')
const peaceful = routes.find((r) => r.kind === 'peaceful')
if (!fastest || !peaceful) throw new Error('Expected a fastest and a peaceful route for metro -> zoo')
const efficientRec = planRoutes('metro', 'zoo', 'efficient') // used only to confirm Efficient favours the fastest walk
console.log(`metro -> zoo: fastest ${fastest.durationMin} min / ${fastest.distanceM} m / ${fastest.mainRoadPct}% main, peaceful ${peaceful.durationMin} min / ${peaceful.distanceM} m / ${peaceful.mainRoadPct}% main (${efficientRec.length} routes for efficient)`)

const edgePts = (e) => [GRAPH.nodes[e.a], ...e.shape, GRAPH.nodes[e.b]]

/** Projects [lng, lat] into a width x height box around a bounding box (metres, equirectangular). */
function projector(points, w, h, padM = 110) {
  const lat0 = points.reduce((s, p) => s + p[1], 0) / points.length
  const kx = Math.cos((lat0 * Math.PI) / 180) * 111320
  const ky = 110574
  const xs = points.map((p) => p[0] * kx), ys = points.map((p) => -p[1] * ky)
  const minX = Math.min(...xs) - padM, maxX = Math.max(...xs) + padM
  const minY = Math.min(...ys) - padM, maxY = Math.max(...ys) + padM
  const s = Math.min(w / (maxX - minX), h / (maxY - minY))
  const ox = (w - (maxX - minX) * s) / 2, oy = (h - (maxY - minY) * s) / 2
  const f = ([lng, lat]) => [r1((lng * kx - minX) * s + ox), r1((-lat * ky - minY) * s + oy)]
  f.scale = s
  f.bounds = { minX: minX / kx, maxX: maxX / kx, minLat: -maxY / ky, maxLat: -minY / ky, kx, ky }
  return f
}
const dFrom = (pts, proj) => pts.map((p, i) => (i ? 'L' : 'M') + proj(p).join(' ')).join('')
const pathLen = (pts, proj) => pts.map(proj).reduce((s, p, i, a) => (i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0)

/** All streets that touch the map area, as a few path elements grouped by colour and width. */
function streetsSvg(proj, w, h, colorOf) {
  const groups = new Map()
  for (const e of GRAPH.edges) {
    const pts = edgePts(e).map(proj).map(([x, y]) => [Math.round(x), Math.round(y)])
    if (!pts.some(([x, y]) => x > -20 && x < w + 20 && y > -20 && y < h + 20)) continue
    const col = colorOf(e)
    const wd = ROAD_W[e.cls] ?? 1.4
    const key = `${col}|${wd}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(pts.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(''))
  }
  // thin streets first so main roads sit on top
  return [...groups.entries()]
    .sort((a, b) => +a[0].split('|')[1] - +b[0].split('|')[1])
    .map(([k, ds]) => {
      const [col, wd] = k.split('|')
      return `<path d="${ds.join('')}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`
    })
    .join('')
}
const noiseColor = (e) => mix(NOISE_RAMP, e.noise)

/* shared drawing pieces */
const PIN = 'M0 -20 C-10 -20 -16 -13 -16 -5 C-16 7 0 22 0 22 C0 22 16 7 16 -5 C16 -13 10 -20 0 -20Z'
const pinSvg = (x, y, s = 1, fill = C.forest) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="${PIN}" fill="${fill}" stroke="${C.paper}" stroke-width="2.5"/><circle cx="0" cy="-5" r="5" fill="${C.paper}"/></g>`
const LEAF = 'M0 8C0-3 5-9 13-11 12-1 8 6 0 8Z'
const markSvg = (size, x = 0, y = 0, extra = '') =>
  `<g transform="translate(${x} ${y}) scale(${size / 64})" ${extra}><rect width="64" height="64" rx="18" fill="${C.forest}"/><path d="M32 11c-8.3 0-15 6.4-15 14.6C17 36.8 32 54 32 54s15-17.2 15-28.4C47 17.4 40.3 11 32 11Z" fill="${C.sage}"/><path d="M32 38c0-8.5 4.2-13.6 10.6-15.4C41.8 31 38.3 36 32 38Z" fill="${C.ivory}"/><path d="M32 38c0-6-3.1-10.2-8.4-11.2.1 6.2 3.2 10.4 8.4 11.2Z" fill="${C.mist}"/></g>`
const pine = (x, y, s = 1, fill = C.forest) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><path d="M0 -34 L-10 -14 H-5 L-14 4 H-6 L-17 24 H17 L6 4 H14 L5 -14 H10 Z"/><rect x="-2.5" y="24" width="5" height="9" rx="1"/></g>`
const wrap = (w, h, title, desc, defsCss, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d" font-family="${SANS}">
<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>
<style>${body.includes('Lora') ? FONT_CSS : ''}${defsCss}${REDUCE}</style>
${body}
</svg>
`
const save = (name, svg) => {
  writeFileSync(join(OUT, name), svg)
  console.log(`wrote docs/brand/${name} (${Math.round(svg.length / 1024)} KB)`)
}
const MOODS = ['peaceful', 'solitude', 'scenic', 'efficient']
const moodTitle = (m) => MOOD_BY_ID[m].title

/* =====================================================================================================
   1. HERO
   ===================================================================================================== */
function hero() {
  const W = 1000, H = 400
  const chips = MOODS.map((m, i) => {
    const x = 56 + i * 112
    return `<g transform="translate(${x} 318)"><rect width="102" height="36" rx="18" fill="${C.paper}" stroke="${C.line}"/><text x="51" y="23" text-anchor="middle" font-size="14" font-weight="600" fill="${C.muted}">${moodTitle(m)}</text>
<g class="on" style="animation-delay:${i === 0 ? 0 : (i * 2.5 - 10).toFixed(1)}s"><rect width="102" height="36" rx="18" fill="${C.forest}"/><text x="51" y="23" text-anchor="middle" font-size="14" font-weight="600" fill="${C.ivory}">${moodTitle(m)}</text></g></g>`
  }).join('')
  const style = css(
    `.on{animation:chip 10s linear infinite}@keyframes chip{0%,22%{opacity:1}25%,100%{opacity:0}}`,
    `.walk{animation:walk 2.6s linear infinite}@keyframes walk{to{stroke-dashoffset:-26}}`,
    `.sun{transform-origin:262px 98px;animation:sun 5s ease-in-out infinite}@keyframes sun{50%{transform:scale(1.12)}}`,
    `.pin{animation:bob 3s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-4px)}}`,
    `.mark{transform-origin:92px 92px;animation:breathe 4s ease-in-out infinite}@keyframes breathe{50%{transform:scale(1.05)}}`,
    `.sway{transform-box:fill-box;transform-origin:50% 100%;animation:sway 6s ease-in-out infinite}@keyframes sway{50%{transform:rotate(1.6deg)}}`,
  )
  const body = `
<rect width="${W}" height="${H}" rx="28" fill="${C.ivory}"/>
<g class="mark">${markSvg(72, 56, 56)}</g>
<text x="56" y="196" font-family="${SERIF}" font-size="68" font-weight="600" fill="${C.forest}" letter-spacing="-1.5">Quiet<tspan fill="${C.sageInk}">Map</tspan></text>
<text x="58" y="244" font-family="${SERIF}" font-size="28" font-weight="500" fill="${C.forest}">Find your own pace.</text>
<text x="58" y="282" font-size="17" fill="${C.muted}">Navigation that values how a journey feels,</text>
<text x="58" y="305" font-size="17" fill="${C.muted}">not only how fast it is.</text>
${chips}
<g transform="translate(620 30)">
  <defs><clipPath id="hc"><circle cx="180" cy="170" r="140"/></clipPath></defs>
  <circle cx="180" cy="170" r="140" fill="${C.mist}"/>
  <circle class="sun" cx="262" cy="98" r="24" fill="${C.sand}" opacity="0.9"/>
  <g clip-path="url(#hc)">
    <path d="M30 205 C 85 160, 150 172, 205 198 S 305 200, 340 168 L340 330 L30 330Z" fill="#BCCDB8"/>
    <path d="M30 240 C 95 200, 170 216, 225 240 S 315 230, 340 212 L340 330 L30 330Z" fill="${C.sage}"/>
    <path d="M30 282 C 105 252, 180 268, 245 282 S 320 274, 340 262 L340 330 L30 330Z" fill="#4E7A5E"/>
    <path class="walk" d="M148 330 C 196 296, 112 272, 168 244 S 222 218, 196 196" fill="none" stroke="${C.ivory}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 12"/>
    <g class="sway">${pine(82, 226, 0.85)}</g><g class="sway" style="animation-delay:-2s">${pine(108, 238, 0.6, C.forestSoft)}</g>
    <g class="sway" style="animation-delay:-4s">${pine(282, 224, 0.9)}</g><g class="sway" style="animation-delay:-1s">${pine(258, 238, 0.55, C.forestSoft)}</g>
    <g class="sway">${pine(60, 290, 1.1, '#1d3228')}</g><g class="sway" style="animation-delay:-3s">${pine(304, 292, 1.2, '#1d3228')}</g>
  </g>
  <g class="pin">${pinSvg(196, 170, 1.15)}</g>
</g>`
  save('hero.svg', wrap(W, H, 'QuietMap: find your own pace', 'The QuietMap logo, a pin holding a leaf, beside the line "Find your own pace." and a calm green hillside where a dotted walking path leads to a map pin. Four mood chips light up in turn: Peaceful, Solitude, Scenic, Efficient.', style, body))
}

/* =====================================================================================================
   2. PROBLEM -> SOLUTION: the same trip, two ways, on the real streets
   ===================================================================================================== */
const TRIP = [...fastest.coords, ...peaceful.coords]
const A = PLACE_BY_ID.metro, B = PLACE_BY_ID.zoo

function problemSolution() {
  const W = 1000, H = 680
  const mw = 426, mh = 318 // map area per panel
  const proj = projector(TRIP, mw, mh)
  const streets = streetsSvg(proj, mw, mh, noiseColor)
  const fD = dFrom(fastest.coords, proj), pD = dFrom(peaceful.coords, proj)
  const fLen = pathLen(fastest.coords, proj), pLen = pathLen(peaceful.coords, proj)
  const start = proj([A.lng, A.lat]), end = proj([B.lng, B.lat])

  // noise rings and crowd dots sit on the main-road stretches of the fastest walk
  const loudEdges = []
  for (const e of GRAPH.edges) {
    if (!['secondary', 'primary'].includes(e.cls)) continue
    const fp = new Set(fastest.coords.map((c) => c.join(',')))
    const pts = edgePts(e)
    if (pts.every((p) => fp.has(p.join(',')) || e.shape.some((s) => fp.has(s.join(','))))) loudEdges.push(e)
  }
  const spots = []
  loudEdges.sort((a, b) => b.lengthM - a.lengthM)
  for (const e of loudEdges) {
    const pts = edgePts(e).map(proj)
    const m = pts[Math.floor(pts.length / 2)]
    if (spots.every((s) => Math.hypot(s[0] - m[0], s[1] - m[1]) > 55)) spots.push(m)
    if (spots.length >= 5) break
  }
  const rings = spots.map(([x, y], i) => [0, 1, 2].map((k) => `<circle class="ring" cx="${x}" cy="${y}" r="6" style="animation-delay:${(i * 0.7 + k * 0.9).toFixed(1)}s"/>`).join('')).join('')
  const crowd = spots.flatMap(([x, y], i) => [[-14, 9], [10, -12], [16, 10]].map(([dx, dy], k) => `<circle class="dot" cx="${r1(x + dx)}" cy="${r1(y + dy)}" r="3.3" style="animation-delay:${(i * 0.3 + k * 0.5).toFixed(1)}s"/>`)).join('')
  // leaves drift beside the calm route
  const leafAt = [0.18, 0.4, 0.62, 0.82].map((t) => {
    const p = peaceful.coords[Math.floor(t * (peaceful.coords.length - 1))]
    const [x, y] = proj(p)
    return { x, y }
  })
  const leaves = leafAt.map((l, i) => `<g transform="translate(${r1(l.x + 8)} ${r1(l.y - 10)})"><g class="leaf" style="animation-delay:${(i * 0.8).toFixed(1)}s"><path d="${LEAF}" fill="${C.sage}" stroke="${C.calm}" stroke-width="1"/></g></g>`).join('')

  const panel = (x, kind) => {
    const isFast = kind === 'fast'
    const route = isFast ? fastest : peaceful
    const d = isFast ? fD : pD
    const col = isFast ? C.fast : C.calm
    const secs = (route.durationMin / 4).toFixed(1)
    return `<g transform="translate(${x} 122)">
  <rect width="450" height="476" rx="20" fill="${C.paper}" stroke="${C.line}"/>
  <g transform="translate(18 16)"><rect width="${isFast ? 118 : 190}" height="30" rx="15" fill="${col}"/><text x="${isFast ? 59 : 95}" y="20" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${isFast ? 'Fastest wins' : 'Your mood decides'}</text></g>
  <g transform="translate(12 58)">
    <rect width="${mw}" height="${mh}" rx="12" fill="${C.ivory}"/>
    <g clip-path="url(#mapclip)">
      <use href="#streets"/>
      ${isFast ? `<g>${rings}</g><g>${crowd}</g>` : `<path class="glow" d="${d}" fill="none" stroke="${C.sage}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><g>${leaves}</g>`}
      <path d="${d}" fill="none" stroke="${C.paper}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle r="6.5" fill="${C.forest}" stroke="${C.paper}" stroke-width="2.5"><animateMotion dur="${secs}s" repeatCount="indefinite" path="${d}"/></circle>
    </g>
    <circle cx="${start[0]}" cy="${start[1]}" r="7" fill="${C.forest}" stroke="${C.paper}" stroke-width="3"/>
    ${pinSvg(end[0], end[1] - 2, 0.9)}
    <text class="halo" x="${start[0] + 11}" y="${start[1] + 17}" font-size="12" font-weight="700" fill="${C.forest}">Metro</text>
    <text class="halo" x="${end[0] + 14}" y="${end[1] - 4}" font-size="12" font-weight="700" fill="${C.forest}">Malaz Zoo</text>
  </g>
  <g transform="translate(22 ${58 + mh + 44})">
    <text font-family="${SERIF}" font-size="34" font-weight="600" fill="${C.forest}">${route.durationMin} min</text>
    <text x="128" y="-1" font-size="15" fill="${C.muted}">${(route.distanceM / 1000).toFixed(1)} km walk</text>
    <text y="30" font-size="15" fill="${C.forest}"><tspan font-weight="700" fill="${isFast ? C.loud : C.calm}">${route.mainRoadPct}%</tspan> of it along main roads${isFast ? ': loud, busy crossings' : ': side streets and park edges'}</text>
  </g>
</g>`
  }
  const style = css(
    `.ring{fill:none;stroke:${C.loud};stroke-width:2.6;opacity:0;transform-box:fill-box;transform-origin:center;animation:ring 2.7s ease-out infinite}@keyframes ring{0%{opacity:.95;transform:scale(.4)}100%{opacity:0;transform:scale(5.2)}}`,
    `.dot{fill:${C.sandInk};animation:hop 1.6s ease-in-out infinite}@keyframes hop{50%{transform:translateY(-3px)}}`,
    `.leaf{animation:drift 3.6s ease-in-out infinite}@keyframes drift{50%{transform:translate(4px,-7px) rotate(18deg)}}`,
    `.glow{opacity:.35;animation:glow 4s ease-in-out infinite}@keyframes glow{50%{opacity:.6}}`,
    `.halo{paint-order:stroke;stroke:${C.ivory};stroke-width:4px;stroke-linejoin:round}`,
  )
  const diff = peaceful.durationMin - fastest.durationMin
  const body = `
<defs><clipPath id="mapclip"><rect width="${mw}" height="${mh}" rx="12"/></clipPath><g id="streets">${streets}</g></defs>
<rect width="${W}" height="${H}" rx="28" fill="${C.ivory}"/>
<text x="40" y="62" font-family="${SERIF}" font-size="34" font-weight="600" fill="${C.forest}">Same trip. Two ways to walk it.</text>
<text x="40" y="92" font-size="15" fill="${C.muted}">Al Malaz Metro Station to Malaz Zoo, on the real streets of Al Malaz, Riyadh. Redder streets are louder (simulated).</text>
${panel(40, 'fast')}${panel(510, 'calm')}
<g transform="translate(500 620)"><rect x="-300" y="-2" width="600" height="38" rx="19" fill="${C.forest}"/><text y="23" text-anchor="middle" font-size="15" font-weight="600" fill="${C.ivory}">${diff} minutes longer, and the share on main roads falls from ${fastest.mainRoadPct}% to ${peaceful.mainRoadPct}%</text></g>`
  save('problem-solution.svg', wrap(W, H, 'The same trip, two ways to walk it', `Two maps of the same walk from Al Malaz Metro Station to Malaz Zoo. On the left the fastest route takes ${fastest.durationMin} minutes with ${fastest.mainRoadPct}% along main roads, with noise rings and crowds. On the right the peaceful route takes ${peaceful.durationMin} minutes with ${peaceful.mainRoadPct}% along main roads, through quieter streets with leaves. A walker moves along each route.`, style, body))
}

/* =====================================================================================================
   3. MOOD SWITCH: change the mood, change the route
   ===================================================================================================== */
function moodSwitch() {
  const W = 1000, H = 520, T = 12
  const mw = 424, mh = 364
  const proj = projector(TRIP, mw, mh, 100)
  const streets = streetsSvg(proj, mw, mh, noiseColor)
  const fD = dFrom(fastest.coords, proj), pD = dFrom(peaceful.coords, proj)
  const start = proj([A.lng, A.lat]), end = proj([B.lng, B.lat])
  // which route each mood recommends for this trip, using the same mood score as the app (src/utils/scoring.ts)
  const rec = {}
  for (const m of MOODS) {
    const rs = planRoutes('metro', 'zoo', m)
    const w = MOOD_BY_ID[m].weights
    const score = (r) => r.attributes.noise * w.noise + r.attributes.crowd * w.crowd + r.attributes.efficiency * w.efficiency + r.attributes.greenery * w.greenery
    rec[m] = rs.slice().sort((a, b) => score(b) - score(a))[0].kind
  }
  console.log('recommended per mood for metro -> zoo:', JSON.stringify(rec))
  const isFastMood = (m) => rec[m] === 'fastest'

  const chips = MOODS.map((m, i) => {
    const x = 40 + i * 112
    return `<g transform="translate(${x} 112)"><rect width="102" height="38" rx="19" fill="${C.paper}" stroke="${C.line}"/><text x="51" y="24" text-anchor="middle" font-size="14" font-weight="600" fill="${C.muted}">${moodTitle(m)}</text>
<g style="animation:q${i} ${T}s linear infinite;opacity:0"><rect width="102" height="38" rx="19" fill="${C.forest}"/><text x="51" y="24" text-anchor="middle" font-size="14" font-weight="600" fill="${C.ivory}">${moodTitle(m)}</text></g></g>`
  }).join('')

  const SEG = [['noise', C.forest, C.ivory, 'Noise'], ['crowd', C.sage, C.forest, 'Crowds'], ['efficiency', C.quiet, C.forest, 'Time'], ['greenery', C.sand, C.forest, 'Greenery']]
  const bars = MOODS.map((m, i) => {
    let x = 0
    const segs = SEG.map(([k, fill, ink, label]) => {
      const pct = Math.round(MOOD_BY_ID[m].weights[k] * 100)
      const w = (pct / 100) * 440
      const s = `<g transform="translate(${r1(x)} 0)"><rect width="${r1(w)}" height="34" fill="${fill}"/>${pct >= 10 ? `<text x="${r1(w / 2)}" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="${ink}">${pct}%</text>` : ''}</g>`
      x += w
      return s
    }).join('')
    return `<g transform="translate(40 196)" style="animation:q${i} ${T}s linear infinite;opacity:0"><clipPath id="bc${i}"><rect width="440" height="34" rx="17"/></clipPath><g clip-path="url(#bc${i})">${segs}</g></g>`
  }).join('')
  const legend = SEG.map(([, fill, , label], i) => `<g transform="translate(${40 + i * 112} 252)"><circle cx="6" cy="6" r="6" fill="${fill}"/><text x="18" y="11" font-size="13" fill="${C.muted}">${label}</text></g>`).join('')

  const card = (kind) => {
    const r = kind === 'fastest' ? fastest : peaceful
    const col = kind === 'fastest' ? C.fast : C.calm
    return `<g transform="translate(40 306)"><rect width="440" height="170" rx="18" fill="${C.paper}" stroke="${col}" stroke-width="2.5"/>
<g transform="translate(20 22)"><rect width="128" height="26" rx="13" fill="${col}"/><text x="64" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">RECOMMENDED</text></g>
<text x="20" y="92" font-family="${SERIF}" font-size="30" font-weight="600" fill="${C.forest}">${kind === 'fastest' ? 'Fastest route' : 'Peaceful route'}</text>
<text x="20" y="124" font-size="16" fill="${C.muted}"><tspan font-weight="700" fill="${C.forest}">${r.durationMin} min</tspan> · ${(r.distanceM / 1000).toFixed(1)} km · ${r.mainRoadPct}% along main roads</text>
<text x="20" y="150" font-size="14" fill="${C.muted}">${kind === 'fastest' ? 'Speed counts most, so the direct walk wins.' : 'Quiet and calm count most, so the side streets win.'}</text></g>`
  }
  const mapRoute = (kind, d, col) => `<g class="r-${kind}"><path d="${d}" fill="none" stroke="${C.paper}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><circle r="6.5" fill="${C.forest}" stroke="${C.paper}" stroke-width="2.5"><animateMotion dur="${kind === 'fastest' ? 4.5 : 5}s" repeatCount="indefinite" path="${d}"/></circle></g>`

  // visible windows per mood, merged for the two routes
  const fastWin = MOODS.map((m, i) => (isFastMood(m) ? i : -1)).filter((i) => i >= 0)
  const calmWin = MOODS.map((m, i) => (!isFastMood(m) ? i : -1)).filter((i) => i >= 0)
  const winKF = (name, idxs) => {
    // idxs are quarter indexes; build a keyframe that is on for those quarters
    const on = (q) => idxs.includes(q)
    const stops = []
    for (let q = 0; q < 4; q++) {
      const a = q * 25, b = a + 25
      stops.push(`${a}%{opacity:${on(q) ? 1 : 0}}${b - 1}%{opacity:${on(q) ? 1 : 0}}`)
    }
    return `@keyframes ${name}{${stops.join('')}}`
  }
  const style = css(
    ...MOODS.map((_, i) => windowKF(`q${i}`, i * 25, i * 25 + 25)),
    winKF('showFast', fastWin), winKF('showCalm', calmWin),
    `.r-fastest,.card-fastest{animation:showFast ${T}s linear infinite}.r-peaceful,.card-peaceful{animation:showCalm ${T}s linear infinite}`,
    `.halo{paint-order:stroke;stroke:${C.ivory};stroke-width:4px;stroke-linejoin:round}`,
  )
  const body = `
<defs><clipPath id="mapclip"><rect width="${mw}" height="${mh}" rx="14"/></clipPath><g id="streets">${streets}</g></defs>
<rect width="${W}" height="${H}" rx="28" fill="${C.ivory}"/>
<text x="40" y="62" font-family="${SERIF}" font-size="34" font-weight="600" fill="${C.forest}">Change the mood, change the route.</text>
<text x="40" y="92" font-size="15" fill="${C.muted}">Same trip, same streets. Only what you care about changes.</text>
${chips}
<text x="40" y="184" font-size="12" font-weight="700" letter-spacing="1.2" fill="${C.muted}">HOW THIS MOOD WEIGHS A ROUTE</text>
${bars}${legend}
<g class="card-peaceful">${card('peaceful')}</g><g class="card-fastest">${card('fastest')}</g>
<g transform="translate(536 112)">
  <rect width="${mw}" height="${mh}" rx="14" fill="${C.paper}" stroke="${C.line}"/>
  <g clip-path="url(#mapclip)"><rect width="${mw}" height="${mh}" fill="${C.ivory}"/><use href="#streets"/>
    ${mapRoute('peaceful', pD, C.calm)}${mapRoute('fastest', fD, C.fast)}
  </g>
  <circle cx="${start[0]}" cy="${start[1]}" r="7" fill="${C.forest}" stroke="${C.paper}" stroke-width="3"/>
  ${pinSvg(end[0], end[1] - 2, 0.9)}
  <text class="halo" x="${start[0] + 11}" y="${start[1] + 17}" font-size="12" font-weight="700" fill="${C.forest}">Metro</text>
  <text class="halo" x="${end[0] + 14}" y="${end[1] - 4}" font-size="12" font-weight="700" fill="${C.forest}">Malaz Zoo</text>
</g>`
  save('mood-switch.svg', wrap(W, H, 'Change the mood, change the route', 'Four mood chips (Peaceful, Solitude, Scenic, Efficient) light up in turn. For the first three moods the recommended route is the peaceful one on side streets; for Efficient it switches to the fastest route on the main road. The weights bar and the map update with each mood.', style, body))
}

/* =====================================================================================================
   4. HOW IT WORKS: four plain steps
   ===================================================================================================== */
function howItWorks() {
  const W = 1000, H = 330, T = 16
  const card = (i, title, text, art) => {
    const x = 30 + i * 242
    return `<g transform="translate(${x} 28)">
  <rect width="226" height="274" rx="20" fill="${C.paper}" stroke="${C.line}"/>
  <rect class="focus" style="animation:f${i} ${T}s linear infinite;opacity:0" width="226" height="274" rx="20" fill="none" stroke="${C.forest}" stroke-width="3"/>
  <circle cx="30" cy="34" r="15" fill="${C.forest}"/><text x="30" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="${C.ivory}">${i + 1}</text>
  <text x="54" y="40" font-size="17" font-weight="700" fill="${C.forest}">${title}</text>
  <g transform="translate(0 62)">${art}</g>
  ${text.map((l, k) => `<text x="22" y="${200 + k * 20}" font-size="14" fill="${C.muted}">${esc(l)}</text>`).join('')}
</g>`
  }
  // 1: mood chips
  const chip = (x, y, t, on) => `<g transform="translate(${x} ${y})"><rect width="88" height="30" rx="15" fill="${on ? C.forest : C.ivory}" stroke="${on ? C.forest : C.line}"/><text x="44" y="20" text-anchor="middle" font-size="13" font-weight="600" fill="${on ? C.ivory : C.muted}">${t}</text></g>`
  const art1 = `${chip(22, 8, 'Peaceful', true)}${chip(116, 8, 'Solitude', false)}${chip(22, 46, 'Scenic', false)}${chip(116, 46, 'Efficient', false)}
<g class="tap"><circle cx="66" cy="23" r="7" fill="none" stroke="${C.sageInk}" stroke-width="2"/></g>`
  // 2: two places
  const art2 = `<path d="M44 78 C80 20, 130 90, 172 30" fill="none" stroke="${C.sage}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/>
<circle cx="44" cy="78" r="9" fill="${C.forest}" stroke="${C.paper}" stroke-width="3"/>
<g class="bobpin">${pinSvg(172, 30, 1.05)}</g>
<text x="44" y="104" text-anchor="middle" font-size="12" font-weight="600" fill="${C.muted}">From</text><text x="172" y="104" text-anchor="middle" font-size="12" font-weight="600" fill="${C.muted}">To</text>`
  // 3: compare routes (bars grow)
  const bar = (y, label, w, col, star) => `<text x="22" y="${y + 11}" font-size="12" font-weight="600" fill="${C.muted}">${label}</text><rect x="86" y="${y}" width="118" height="14" rx="7" fill="${C.ivory}"/><rect class="grow" x="86" y="${y}" width="${w}" height="14" rx="7" fill="${col}" style="animation-delay:${star ? 0.3 : 0}s"/>`
  const art3 = `${bar(12, 'Fastest', 70, C.fast)}${bar(40, 'Peaceful', 104, C.calm, true)}${bar(68, 'Balanced', 88, C.sand)}
<g transform="translate(184 38)" class="popin"><path d="${LEAF}" fill="${C.sage}" stroke="${C.calm}" stroke-width="1.2" transform="scale(1.1)"/></g>`
  // 4: walk
  const walkPath = 'M22 84 C60 80, 70 34, 112 44 S 168 20, 204 28'
  const art4 = `<path d="${walkPath}" fill="none" stroke="${C.calm}" stroke-width="4.5" stroke-linecap="round"/>
<circle r="7" fill="${C.forest}" stroke="${C.paper}" stroke-width="2.5"><animateMotion dur="4s" repeatCount="indefinite" path="${walkPath}"/></circle>
${[0, 1, 2, 3, 4].map((k) => `<g transform="translate(${34 + k * 34} 108)"><path class="lf" style="animation-delay:${(k * 0.35).toFixed(2)}s" d="${LEAF}" fill="${C.sage}" stroke="${C.calm}" stroke-width="1.2" transform="scale(1.25)"/></g>`).join('')}`
  const style = css(
    ...[0, 1, 2, 3].map((i) => windowKF(`f${i}`, i * 25, i * 25 + 25)),
    `.tap{transform-box:fill-box;transform-origin:center;animation:tap 2.4s ease-in-out infinite}@keyframes tap{0%,100%{transform:scale(.8);opacity:.4}50%{transform:scale(1.5);opacity:0}}`,
    `.bobpin{animation:bob 2.4s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-4px)}}`,
    `.grow{transform-box:fill-box;transform-origin:left center;animation:grow 4s ease-out infinite}@keyframes grow{0%{transform:scaleX(.05)}35%,100%{transform:scaleX(1)}}`,
    `.popin{transform-box:fill-box;transform-origin:center;animation:pop 4s ease-out infinite}@keyframes pop{0%,35%{transform:scale(0);opacity:0}50%{transform:scale(1.3)}60%,100%{transform:scale(1);opacity:1}}`,
    `.lf{opacity:.25;animation:lit 4s ease-out infinite}@keyframes lit{0%,15%{opacity:.25}35%,100%{opacity:1}}`,
  )
  const body = `<rect width="${W}" height="${H}" rx="28" fill="${C.ivory}"/>
${card(0, 'Pick a mood', ['Peaceful, Solitude,', 'Scenic or Efficient.'], art1)}
${card(1, 'Choose two places', ['Tap the map or use', 'the list.'], art2)}
${card(2, 'Compare routes', ['The best match for your', 'mood is recommended.'], art3)}
${card(3, 'Walk it calmly', ['Follow the route, then', 'rate how calm it felt.'], art4)}
${[0, 1, 2].map((i) => `<path d="M${30 + (i + 1) * 242 - 14} 165 l8 6 l-8 6" fill="none" stroke="${C.sageInk}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`
  save('how-it-works.svg', wrap(W, H, 'How QuietMap works in four steps', 'Four cards in a row: pick a mood, choose two places, compare routes where the best match is recommended, and walk the route calmly. Each card is highlighted in turn.', style, body))
}

/* =====================================================================================================
   5. STREET GRAPH: how the app finds a calm route
   ===================================================================================================== */
function streetGraph() {
  const W = 1000, H = 560, T = 18
  const mw = 590, mh = 470
  const proj = projector(TRIP, mw, mh, 130)
  const [pad0, pad1] = [proj([A.lng, A.lat]), proj([B.lng, B.lat])]
  const inView = (p) => p[0] > 4 && p[0] < mw - 4 && p[1] > 4 && p[1] < mh - 4
  const neutral = streetsSvg(proj, mw, mh, () => '#D3CFBC')
  const colored = streetsSvg(proj, mw, mh, noiseColor)
  const peaceW = MOOD_BY_ID.peaceful.weights
  const cost = (e) => edgeCost(e, peaceW)

  // spread out from the start exactly as Dijkstra does, and note how far each junction is
  const src = nearestNode(GRAPH, A.lat, A.lng).node, dst = nearestNode(GRAPH, B.lat, B.lng).node
  const dist = new Float64Array(GRAPH.nodes.length).fill(Infinity)
  dist[src] = 0
  const done = new Uint8Array(GRAPH.nodes.length)
  const queue = [[0, src]]
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0])
    const [, u] = queue.shift()
    if (done[u]) continue
    done[u] = 1
    if (u === dst) break
    for (const { to, edge } of GRAPH.adj[u]) {
      const nd = dist[u] + cost(edge)
      if (nd < dist[to]) { dist[to] = nd; queue.push([nd, to]) }
    }
  }
  const goalD = dist[dst]
  const candidates = GRAPH.nodes.map((n, i) => ({ p: proj(n), i })).filter((n) => inView(n.p) && GRAPH.adj[n.i].length >= 3)
  const nodes = [] // keep dots at least 9 px apart so the web reads as a web, not a blur
  for (const n of candidates) if (nodes.every((k) => Math.hypot(k.p[0] - n.p[0], k.p[1] - n.p[1]) > 9)) nodes.push(n)
  const settled = nodes.filter((n) => done[n.i] && dist[n.i] <= goalD)
  const K = 14
  const bucket = (n) => Math.min(K - 1, Math.floor((dist[n.i] / goalD) * K))
  const dots = nodes.map((n) => `<circle cx="${n.p[0]}" cy="${n.p[1]}" r="2.8"/>`).join('')
  const waveGroups = Array.from({ length: K }, (_, k) => `<g class="wave" style="animation-name:w${k}">${settled.filter((n) => bucket(n) === k).map((n) => `<circle cx="${n.p[0]}" cy="${n.p[1]}" r="4.2" fill="${mix([[0, '#F1DFB4'], [0.5, '#D3A04C'], [1, '#7A3F1B']], dist[n.i] / goalD)}"/>`).join('')}</g>`).join('')

  const pD = dFrom(peaceful.coords, proj), pL = pathLen(peaceful.coords, proj)
  const fadeOut = '97%{opacity:1}100%{opacity:0}'
  const waveKF = Array.from({ length: K }, (_, k) => {
    const a = 62 + (k / K) * 20
    return `@keyframes w${k}{0%,${a.toFixed(1)}%{opacity:0;transform:scale(.3)}${(a + 1.4).toFixed(1)}%{opacity:1;transform:scale(1)}${fadeOut}}`
  }).join('')
  const stages = [
    ['Streets become a web', `Each junction is a dot and each street a link. Al Malaz has ${GRAPH.nodes.length.toLocaleString('en-US')} junctions and ${GRAPH.edges.length.toLocaleString('en-US')} streets.`],
    ['Every street gets a score', 'Noise, crowding and greenery colour each street. Redder means louder. The scores are simulated.'],
    ['The gentlest path wins', 'The app spreads out from the start, always extending the cheapest way so far, until it reaches the destination.'],
  ]
  const wrapText = (t, n) => {
    const words = t.split(' '), lines = []
    let cur = ''
    for (const w of words) { if ((cur + ' ' + w).trim().length > n) { lines.push(cur); cur = w } else cur = (cur + ' ' + w).trim() }
    lines.push(cur)
    return lines
  }
  const stageCards = stages.map(([h, t], i) => {
    const y = 70 + i * 156
    return `<g transform="translate(668 ${y})"><rect width="292" height="140" rx="18" fill="${C.paper}" stroke="${C.line}"/>
<rect style="animation:s${i} ${T}s linear infinite;opacity:0" width="292" height="140" rx="18" fill="none" stroke="${C.forest}" stroke-width="3"/>
<circle cx="28" cy="32" r="14" fill="${C.forest}"/><text x="28" y="37.5" text-anchor="middle" font-size="15" font-weight="700" fill="${C.ivory}">${i + 1}</text>
<text x="52" y="38" font-size="16" font-weight="700" fill="${C.forest}">${h}</text>
${wrapText(t, 38).map((l, k) => `<text x="20" y="${70 + k * 21}" font-size="14" fill="${C.muted}">${esc(l)}</text>`).join('')}</g>`
  }).join('')
  const legend = `<g transform="translate(16 ${mh - 26})" style="animation:legend ${T}s linear infinite;opacity:0"><rect x="-8" y="-8" width="238" height="30" rx="15" fill="${C.paper}" opacity="0.92"/><text x="6" y="12" font-size="12" font-weight="600" fill="${C.muted}">Quiet</text><rect x="48" y="4" width="120" height="8" rx="4" fill="url(#nr)"/><text x="176" y="12" font-size="12" font-weight="600" fill="${C.muted}">Loud</text></g>`
  const style = css(
    ...[0, 1, 2].map((i) => windowKF(`s${i}`, [0, 31, 62][i], [31, 62, 100][i])),
    waveKF,
    `.nodes{opacity:0;animation:nodes ${T}s linear infinite}@keyframes nodes{0%,2%{opacity:0}8%,96%{opacity:1}100%{opacity:0}}`,
    `.col{opacity:0;animation:col ${T}s linear infinite}@keyframes col{0%,31%{opacity:0}38%,96%{opacity:1}100%{opacity:0}}`,
    `@keyframes legend{0%,32%{opacity:0}38%,96%{opacity:1}100%{opacity:0}}`,
    `.wave{opacity:0;transform-box:fill-box;transform-origin:center;animation-duration:${T}s;animation-timing-function:linear;animation-iteration-count:infinite}`,
    `.route{stroke-dasharray:${r1(pL)};stroke-dashoffset:${r1(pL)};opacity:0;animation:route ${T}s linear infinite}@keyframes route{0%,84%{stroke-dashoffset:${r1(pL)};opacity:1}94%{stroke-dashoffset:0;opacity:1}96%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}`,
    `.halo{paint-order:stroke;stroke:${C.ivory};stroke-width:4px;stroke-linejoin:round}`,
  )
  const body = `
<defs><clipPath id="mapclip"><rect width="${mw}" height="${mh}" rx="16"/></clipPath>
<linearGradient id="nr" x1="0" x2="1">${NOISE_RAMP.map(([v, c]) => `<stop offset="${((v - 15) / 80) * 100}%" stop-color="${c}"/>`).join('')}</linearGradient></defs>
<rect width="${W}" height="${H}" rx="28" fill="${C.ivory}"/>
<text x="40" y="50" font-family="${SERIF}" font-size="30" font-weight="600" fill="${C.forest}">How it finds a calm route</text>
<g transform="translate(40 70)">
  <rect width="${mw}" height="${mh}" rx="16" fill="${C.paper}" stroke="${C.line}"/>
  <g clip-path="url(#mapclip)"><rect width="${mw}" height="${mh}" fill="${C.ivory}"/>
    ${neutral}
    <g class="col">${colored}</g>
    <g class="nodes" fill="${C.paper}" stroke="${C.muted}" stroke-width="1.2">${dots}</g>
    ${waveGroups}
    <path class="route" d="${pD}" fill="none" stroke="${C.paper}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="route" d="${pD}" fill="none" stroke="${C.calm}" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <circle cx="${pad0[0]}" cy="${pad0[1]}" r="7" fill="${C.forest}" stroke="${C.paper}" stroke-width="3"/>
  ${pinSvg(pad1[0], pad1[1] - 2, 0.95)}
  <text class="halo" x="${pad0[0] + 11}" y="${pad0[1] + 17}" font-size="12" font-weight="700" fill="${C.forest}">Start: Metro</text>
  <text class="halo" x="${pad1[0] + 14}" y="${pad1[1] - 4}" font-size="12" font-weight="700" fill="${C.forest}">Malaz Zoo</text>
  ${legend}
</g>
${stageCards}`
  save('street-graph.svg', wrap(W, H, 'How QuietMap finds a calm route', 'A map of real Al Malaz streets. First the streets become a web of junctions, then every street is coloured by how noisy it is, then a search spreads out from the start junction until it reaches the destination and draws the gentlest path.', style, body))
}

/* =====================================================================================================
   6. IDENTITY BOARD
   ===================================================================================================== */
function identity() {
  const W = 1000, H = 640
  const swatches = [
    ['Deep Forest', '#243D31', C.ivory, 'Text, marks, the main action'],
    ['Soft Sage', '#87A98C', C.forest, 'Leaves, accents, progress'],
    ['Forest Mist', '#DDE5D8', C.forest, 'Calm surfaces and tints'],
    ['Warm Ivory', '#F5F3E9', C.forest, 'The page itself'],
    ['Earth Sand', '#CBAD85', C.forest, 'Pins and warm highlights'],
    ['Quiet Blue', '#8293AD', C.forest, 'The fast route, kept quiet'],
  ]
  const sw = swatches.map(([n, hex, ink, use], i) => {
    const x = 32 + i * 156
    return `<g transform="translate(${x} 372)" class="rise" style="animation-delay:${(i * 0.12).toFixed(2)}s"><rect width="144" height="92" rx="16" fill="${hex}" stroke="${C.line}"/>
<text x="14" y="30" font-size="14" font-weight="700" fill="${ink}">${n}</text><text x="14" y="50" font-size="12" fill="${ink}" opacity="0.85">${hex}</text>
<text x="0" y="116" font-size="12" fill="${C.muted}">${esc(use)}</text></g>`
  }).join('')
  const style = css(
    `.rise{animation:rise .9s ease-out both}@keyframes rise{from{opacity:0;transform:translateY(10px)}}`,
    `.mark{transform-origin:110px 120px;animation:breathe 4s ease-in-out infinite}@keyframes breathe{50%{transform:scale(1.05)}}`,
    `.leafspin{transform-box:fill-box;transform-origin:50% 100%;animation:leaf 4s ease-in-out infinite}@keyframes leaf{50%{transform:rotate(6deg)}}`,
  )
  const body = `
<rect width="${W}" height="${H}" rx="28" fill="${C.ivory}"/>
<g transform="translate(32 32)"><rect width="268" height="300" rx="24" fill="${C.forest}"/>
  <g transform="translate(-0 0)"><g class="mark" style="transform-origin:134px 130px">${markSvg(150, 59, 55).replace('<rect width="64" height="64" rx="18" fill="#243D31"/>', `<rect width="64" height="64" rx="18" fill="${C.forestSoft}"/>`)}</g></g>
  <text x="134" y="248" text-anchor="middle" font-size="14" font-weight="700" fill="${C.ivory}">The mark</text>
  <text x="134" y="270" text-anchor="middle" font-size="13" fill="${C.mist}">A pin that holds a leaf</text></g>
<g transform="translate(316 32)"><rect width="652" height="300" rx="24" fill="${C.paper}" stroke="${C.line}"/>
  <text x="36" y="58" font-size="12" font-weight="700" letter-spacing="1.4" fill="${C.muted}">NAME AND LINE</text>
  <text x="36" y="148" font-family="${SERIF}" font-size="88" font-weight="600" fill="${C.forest}" letter-spacing="-2">Quiet<tspan fill="${C.sageInk}">Map</tspan></text>
  <text x="38" y="196" font-family="${SERIF}" font-size="32" font-weight="500" fill="${C.forest}">Find your own pace.</text>
  <text x="38" y="236" font-size="16" fill="${C.muted}">Navigation that values how a journey feels, not only how fast it is.</text>
  <text x="38" y="266" font-size="16" fill="${C.muted}">Comfort comes first.  You've arrived. Take your time.</text></g>
<text x="32" y="358" font-size="12" font-weight="700" letter-spacing="1.4" fill="${C.muted}">PALETTE</text>
${sw}
<g transform="translate(32 500)"><rect width="472" height="112" rx="18" fill="${C.paper}" stroke="${C.line}"/>
  <text x="22" y="30" font-size="12" font-weight="700" letter-spacing="1.4" fill="${C.muted}">HEADINGS: LORA</text>
  <text x="22" y="72" font-family="${SERIF}" font-size="34" font-weight="600" fill="${C.forest}">Warm, bookish, calm</text>
  <text x="22" y="98" font-size="13" fill="${C.muted}">A serif with a gentle voice, for names and big moments.</text></g>
<g transform="translate(520 500)"><rect width="448" height="112" rx="18" fill="${C.paper}" stroke="${C.line}"/>
  <text x="22" y="30" font-size="12" font-weight="700" letter-spacing="1.4" fill="${C.muted}">INTERFACE: INTER</text>
  <text x="22" y="66" font-size="20" font-weight="600" fill="${C.forest}">Noise comfort · Crowd comfort · Nature</text>
  <text x="22" y="98" font-size="13" fill="${C.muted}">Clear at small sizes, so scores read at a glance.</text></g>`
  save('identity.svg', wrap(W, H, 'QuietMap brand identity', 'A brand board. The mark is a pin holding a leaf on a deep forest tile. The name is set in Lora with "Map" in sage. The line is "Find your own pace." Six palette colours: Deep Forest, Soft Sage, Forest Mist, Warm Ivory, Earth Sand and Quiet Blue. Headings use Lora and the interface uses Inter.', style, body))
}

hero()
problemSolution()
moodSwitch()
howItWorks()
streetGraph()
identity()
await server.close()

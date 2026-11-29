# QuietMap — Find your own pace

A mood-based navigation prototype that prioritises **environmental comfort** (noise, crowds, greenery) over raw
travel time. Built as a three-day UI/UX hackathon MVP.

> **This is a demonstration.** Noise, crowd and greenery scores are **simulated**, and the "navigation" is a
> **simulated walk** along the route you choose. It is not real GPS navigation and not a source of real-world
> environmental data.

## Setup

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run typecheck  # TypeScript only
```

No backend, database, API keys or accounts are needed. The only network requests the running app makes are
OpenStreetMap map tiles.

## Demo walkthrough (about 2 minutes)

1. **Welcome → Introduction** – read the idea; both screens have working Back/Continue.
2. **Mood** – pick Peaceful, Solitude, Scenic or Efficient. The weights it applies are shown under the cards.
3. **Explore map** – the origin starts at *Al Malaz Metro Station*. Choose a destination from the list **or tap a
   marker on the map** (the highlighted field is the one a tap will fill). Change mood any time with the chip at the top.
4. **Route comparison** – routes are worked out on the spot from the street network: *Fastest*, a *Peaceful* route,
   a *Balanced* in-between when the map offers one, and a route *Tuned for you* when the engine finds one that beats
   all of those for your mood. The best match is pre-selected and tagged *Recommended*. **Switch mood from the chip
   and watch the routes and the recommendation change.** Tap a card (or a line on the map) to highlight a different
   route. Where the map has no quieter way, fewer routes are shown and the screen says so.
5. **Navigation** – a simulated walker follows the route (~40 s). Pause/resume, end the journey, or use
   **Skip to arrival**.
6. **Arrival** – duration, distance, mood match, and a five-leaf calm rating. *Return to map* starts again from where
   you arrived.

Tip: `?tiles=off` at the end of the URL previews the **schematic fallback** that appears automatically when map tiles
cannot load (offline venue Wi-Fi, blocked tile server, etc.).

Good pairs to try (recommended route per mood):

| Pair | Peaceful | Solitude | Scenic | Efficient |
|---|---|---|---|---|
| Kuwait Roundabout Garden → Malaz Zoo | Peaceful | Tuned for you | Peaceful | Fastest |
| Metro → Malaz Zoo | Peaceful | Peaceful | Peaceful | Fastest |
| Kuwait Roundabout Garden → Metro | Peaceful | Peaceful | Peaceful | Balanced |

Efficient versus the rest is the clearest switch. Peaceful, Solitude and Scenic often agree because Al Malaz is a
uniform residential grid with few parks, so there is usually one clearly quieter way.

## How the mood model works

Each route carries four normalised scores (0–100, higher is better): **noise comfort**, **crowd comfort**,
**travel efficiency**, **greenery**. A mood is a set of weights:

| Mood | Noise | Crowd | Efficiency | Greenery |
|---|---:|---:|---:|---:|
| Peaceful | 40% | 30% | 20% | 10% |
| Solitude | 25% | 45% | 25% | 5% |
| Scenic | 20% | 10% | 10% | 60% |
| Efficient | 10% | 10% | 70% | 10% |

`compatibility = Σ (attribute × weight)`, rounded. The route with the highest score is recommended (ties go to the
more efficient, then the shorter route). It is deterministic: no AI service, no randomness at run time.

**Hard constraints come first.** Every route has `safe` and `legalAccess` flags; `scoreRoutes()` in
[`src/utils/scoring.ts`](src/utils/scoring.ts) removes any route failing either before scores are compared, so a quiet
route can never be recommended at the expense of safety or legal access. Moods express a *journey preference*, not a
psychological assessment.

## How routes are found

The streets of Al Malaz are a graph: 2,475 junctions and 3,564 street segments from OpenStreetMap. Each segment has
simulated noise, crowd and greenery levels. A mood is a set of weights, and the cost of walking one segment is its time
share times everything you dislike about it:

```
cost(segment) = (minutes / 12) × ( w_speed + w_noise × noise + w_crowd × crowd + w_green × (1 − green) )
```

Every term is intensity × time, so a route's cost is the sum of its segments and is never negative. That makes
**A\*** (Dijkstra with a straight-line estimate to the goal) exact: it returns the cheapest route for any weights, in
a few milliseconds, in the browser (`src/routing/`). For each pair of places:

| Route | How it is found |
|---|---|
| Fastest | A\* on travel time only |
| Peaceful | A\* with quiet-and-green weights (noise 40, crowd 20, speed 10, green 30), at most 1.6× the fastest walk |
| Balanced | The first route found while sweeping the weights from Fastest toward Peaceful that uses different streets from both. Shown only if the network offers one |
| Tuned for you | A\* with your mood's weights at three speed settings, scored with the mood score above. Shown only if it uses different streets from the others and beats all of them |

Detour limits are enforced by raising the speed weight until the route fits (Lagrangian relaxation). A route is never
shown twice: candidates that follow almost the same streets as one already on screen are dropped, so some pairs show
two routes, and one pair shows a single route because the map data has no quieter way.

## Project structure

```
src/
  App.tsx                 screen flow + shared state (Welcome → … → Arrival)
  screens/                one file per screen (7)
  components/             reusable UI: Button, MapView, MapLayout, MoodCard, RouteCard, PlaceSelect, …
  routing/
    graph.ts              decodes the street network, nearest-junction lookup
    cost.ts               the segment cost, route style weights, detour limits
    search.ts             Dijkstra / A* over the graph
    planner.ts            builds the routes for a pair of places and a mood, plus turn instructions
  data/
    moods.ts              mood weights
    places.ts             the five demo locations (Al Malaz, Riyadh)
    routes.ts             getRoutesBetween(): the entry point the screens call
    graph.generated.json  the Al Malaz walking network (built by scripts/generate-graph.mjs)
    routes.generated.json (superseded: 60 predefined routes, no longer used by the app)
  utils/                  scoring, geo (simulation maths), formatting, display helpers
  types/                  shared TypeScript types
  styles/index.css        design tokens (Tailwind v4 @theme) + Leaflet tuning
scripts/generate-graph.mjs    dev-time tool that builds graph.generated.json from OpenStreetMap
scripts/generate-routes.mjs   (superseded) the tool that produced routes.generated.json
```

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet + OpenStreetMap tiles, Lucide icons, self-hosted
Lora and Inter fonts (`@fontsource`). Nothing else.

## Design system

Palette: Deep Forest `#243D31`, Soft Sage `#87A98C`, Forest Mist `#DDE5D8`, Warm Ivory `#F5F3E9`, Earth Sand
`#CBAD85`, Quiet Blue `#8293AD`. The pale palette colours are too light for text or thin map lines, so darker tints of
the same hues (`sage-ink`, `sand-ink`, `quiet-ink`, `muted`) are used where contrast matters. Headings use Lora,
interface text uses Inter, spacing follows an 8px rhythm, interactive targets are at least 44–48px, focus rings are
always visible, and `prefers-reduced-motion` is respected. Map tiles are desaturated slightly so the palette stays
dominant and route lines stay readable.

## Data and limitations

- **District:** Al Malaz, Riyadh. Locations (metro station, King Abdullah Park, Malaz Zoo, Kuwait Roundabout Garden,
  Alam El Teb Hospital) are real OpenStreetMap landmarks; all five were checked to fall inside Al Malaz.
- **The street network is real.** Walkable ways, parks and trees were fetched **once, at development time**, from the
  public OpenStreetMap Overpass API by `scripts/generate-graph.mjs` and saved to JSON (about 180 KB). The app itself
  never calls a routing service: it runs A\* on that file. To regenerate: `node scripts/generate-graph.mjs` (needs
  internet; results are cached in `scripts/.overpass-cache.json`). Stairs and private or no-foot ways are left out.
- **Street comfort levels are simulated.** Noise comes from road class, speed limit, lanes, a nearby hospital and
  greenery. Crowding comes from road class and distance to the metro station, zoo and hospital. Greenery comes from the
  share of a street inside mapped parks and grass, falling back to the approximate park areas used before. None of it is
  measured, and there is no live traffic or sensor data.
- **Greenery data is thin here.** OpenStreetMap has only a dozen green polygons and no mapped trees in this area, so
  Scenic often agrees with Peaceful. Better tree-cover data would sharpen it.
- **Some pairs have no quieter way.** The map data offers no quieter route between Kuwait Roundabout Garden and Alam
  El Teb Hospital (the search finds the same main-road walk at any comfort weight), so that pair shows one route.
- **Turn instructions are derived from the street shapes.** Street names appear only where OpenStreetMap has a name in
  plain letters.
- **Walking only**, at 4.5 km/h. Distances and times are estimates from the route geometry.
- **Navigation is a simulation.** The walker moves along the polyline at a fixed accelerated speed; turn prompts come
  from the route data. There is no GPS, rerouting or voice guidance.
- The tile server is OpenStreetMap's public one, which is fine for demos but not for production traffic. Swap
  `TILE_URL` in `src/components/MapView.tsx` for a hosted provider if you deploy this.
- Ratings on the arrival screen are not stored.
- Left out on purpose (outside the MVP): accounts, backend, social features, chatbots, external AI, live crowd or noise
  data, payments, Arabic/RTL support, saved destinations and detour preferences.

## Attribution

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, rendered with
[Leaflet](https://leafletjs.com). Attribution is shown on every map. Icons: [Lucide](https://lucide.dev) (ISC).
Fonts: Lora and Inter (SIL OFL) via Fontsource.

# QuietMap — Find your own pace

A mood-based navigation prototype that prioritises **environmental comfort** (noise, crowds, greenery) over raw
travel time. Built as a three-day UI/UX hackathon MVP.

> **This is a demonstration.** Noise, crowd and greenery scores are **simulated**, and the "navigation" is a
> **simulated walk** along a predefined path. It is not real GPS navigation and not a source of real-world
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
4. **Route comparison** – three routes (Fastest, Balanced, Peaceful) are drawn on the map. The best match for your
   mood is pre-selected and tagged *Recommended*. **Switch mood from the chip and watch the recommendation change.**
   Tap a card (or a line on the map) to highlight a different route.
5. **Navigation** – a simulated walker follows the route (~40 s). Pause/resume, end the journey, or use
   **Skip to arrival**.
6. **Arrival** – duration, distance, mood match, and a five-leaf calm rating. *Return to map* starts again from where
   you arrived.

Tip: `?tiles=off` at the end of the URL previews the **schematic fallback** that appears automatically when map tiles
cannot load (offline venue Wi-Fi, blocked tile server, etc.).

Good pairs to try (different moods favour different routes):

| Pair | Peaceful | Solitude | Scenic | Efficient |
|---|---|---|---|---|
| Metro → Kuwait Roundabout Garden | Balanced | Balanced | Peaceful | Balanced |
| King Abdullah Park → Malaz Zoo | Peaceful | Balanced | Peaceful | Fastest |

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

## Project structure

```
src/
  App.tsx                 screen flow + shared state (Welcome → … → Arrival)
  screens/                one file per screen (7)
  components/             reusable UI: Button, MapView, MapLayout, MoodCard, RouteCard, PlaceSelect, …
  data/
    moods.ts              mood weights
    places.ts             the five demo locations (Al Malaz, Riyadh)
    routes.ts             typed access to the route data
    routes.generated.json 60 predefined routes (5 places × 4 destinations × 3 routes)
  utils/                  scoring, geo (simulation maths), formatting, display helpers
  types/                  shared TypeScript types
  styles/index.css        design tokens (Tailwind v4 @theme) + Leaflet tuning
scripts/generate-routes.mjs   dev-time tool that produced routes.generated.json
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
- **Route geometry** follows real walkable ways. It was fetched **once, at development time**, from a public
  OpenStreetMap pedestrian routing server by `scripts/generate-routes.mjs` and saved to JSON. The app itself never calls
  a routing service. To regenerate: `node scripts/generate-routes.mjs` (needs internet; takes a few minutes the first
  time, results are cached in `scripts/.osrm-cache.json`).
- **Scores are simulated.** Greenery is estimated from how much of a path passes through the park areas; noise and
  crowd comfort come from fixed per-route-type profiles with small deterministic variation. None of it is measured.
  Route "Balanced" and "Peaceful" paths are chosen by the generator, not by live traffic or sensor data.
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

# How QuietMap is put together

## The flow

`src/App.tsx` owns all state and renders one screen at a time:
Welcome, Introduction, Mood, Explore (map), Routes, Navigation, Arrival.
The heavy screens (Explore, Routes, Navigation, Arrival) are loaded on demand and prefetched once the first screen
has shown. Screens are plain components that receive props.

## Routing

The walking network is generated from OpenStreetMap by the scripts in `scripts/` into `src/routing/graph.ts`.
Every street segment (edge) carries a length and simulated noise, crowd and greenery values.

- `src/routing/cost.ts`: the cost of walking one edge is its time share times a weighted sum of what you dislike
  about it (noise, crowds, lack of greenery, plus a time term). Because every term is "intensity times time" the cost
  adds up along a route, which is what lets Dijkstra and A* give exact answers. Walking speed comes from the pace
  setting.
- `src/routing/search.ts`: the shortest-path search.
- `src/routing/planner.ts`: builds the routes shown on screen. Three fixed styles (fastest, balanced, peaceful) are
  cached per pair of places and pace; a route tuned to the mood (weights from `src/data/moods.ts`) and, when asked, a
  "within your limit" route that respects an extra-minutes budget are computed on demand.

## Scoring

`src/utils/scoring.ts` turns a route's four attribute scores (0-100, higher is better) into a mood match with the
mood's weights. Unsafe or inaccessible routes are never eligible, and ties go to efficiency then distance.

## Language

`src/i18n/messages.ts` holds the English and Arabic messages. `tr(key, vars)` fills `{name}` values, and
`{n|min}` writes Arabic minute agreement. The screen is re-created when the language changes, and `<html lang dir>`
follows it.

## Stored on the device

Nothing leaves the browser except map tiles, and weather from Open-Meteo if you opt in to Live conditions (`src/utils/weather.ts`). Keys (all `quietmap.<name>.v1`):

| Key | What |
|---|---|
| `walks` | rated walks (latest 50) |
| `trips` | saved trips (latest 6) |
| `custom-mood` | the Custom mood's four sliders |
| `mood` | the last mood you picked |
| `lang`, `theme`, `calm`, `units`, `pace` | preferences |
| `voice`, `haptics`, `live` | spoken cues, vibration cues and live weather, all off by default |

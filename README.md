<p align="center">
  <img src="docs/brand/hero.svg" alt="QuietMap: find your own pace. The QuietMap logo, a pin holding a leaf, beside a calm green hillside with a dotted walking path, and four moods: Peaceful, Solitude, Scenic and Efficient." width="100%">
</p>

<p align="center"><a href="https://github.com/O1Wg/QuietMap/actions/workflows/ci.yml"><img src="https://github.com/O1Wg/QuietMap/actions/workflows/ci.yml/badge.svg" alt="CI status"></a></p>

<p align="center"><b>QuietMap is a walking map that finds the route that feels right, not only the one that is fastest.</b></p>

<p align="center"><a href="https://o1wg.github.io/QuietMap/"><b>Try the live demo →</b></a> · works on a phone, in English or Arabic, no sign-up</p>

> **This is a demonstration.** Noise, crowd and greenery scores are **simulated**, and the "navigation" is a
> **simulated walk** along the route you choose by default (you can switch to your real GPS position, see below). It is
> not a certified navigation product and its scores are not real-world environmental data. It was built as a three-day UI/UX hackathon MVP.

**Jump to:** [The problem](#the-problem) · [The solution](#the-solution) · [The brand](#the-brand) ·
[How it works](#how-it-works-in-plain-words) · [App tour](#app-tour) · [Try it](#try-it) ·
[For developers](#for-developers)

*The pictures on this page move. They pause if your device is set to reduce motion.*

---

## The problem

Most map apps lead with one question: **what is the fastest way?**

For driving that can be enough. For walking it often is not. The quickest walk usually follows the biggest road, past
the loudest traffic and the busiest crossings. A calmer way may be only a few minutes longer, but nothing on the
screen tells you it exists. You either know the neighbourhood already, or you guess.

That matters to anyone who finds noise and crowds tiring, and to anyone who simply wants a gentler walk to an
appointment, a park or the metro.

The demo shows it on a real trip, from Al Malaz Metro Station to Malaz Zoo in Riyadh. The fastest walk takes 38 minutes,
and 83% of it runs along main roads.

## The solution

QuietMap asks a different question first: **how do you want this journey to feel?**

<p align="center">
  <img src="docs/brand/problem-solution.svg" alt="The same walk from Al Malaz Metro Station to Malaz Zoo, shown twice on a map of real streets. Left: the fastest route, 38 minutes, with 83% along main roads, shown with noise rings and crowds. Right: the peaceful route, 42 minutes, with 37% along main roads, shown with leaves. A walker moves along each route." width="100%">
</p>

You pick a mood. QuietMap looks at the real streets, compares the routes and recommends the best match, with a short
reason. On the trip above, the Peaceful mood adds 4 minutes and cuts the share of the walk on main roads from 83% to
37%.

- **Four moods.** Peaceful, Solitude, Scenic or Efficient. Each one weighs noise, crowds, time and greenery
  differently.
- **Routes side by side.** Fastest, Peaceful, a Balanced in-between and, when it helps, one *Tuned for you*.
- **A reason for every pick.** Each recommendation comes with a "Why this one".
- **One tap to change your mind.** Switch the mood and the routes and the recommendation update straight away.
- **Safety first.** A route that is unsafe or not legally accessible is never recommended, however quiet it is.
- **Honest about the demo.** Wherever scores appear, the app says they are simulated.
- **Your own mood.** A Custom mood lets you set how much noise, crowds, time and greenery each matter to you.
- **A time limit.** Say how many extra minutes you will accept and get a "Within your limit" route.
- **Your pace.** Slow, Normal or Brisk changes every time estimate.
- **Arabic and English.** Full right-to-left Arabic, switchable at any time.
- **Share, save and review.** Share a trip as a link, save trips as shortcuts, rate walks and see which kind of
  route you like best. All of it stays on your device.
- **Take it with you.** Save your trips, ratings and settings to a file and load them on another device. No account,
  nothing uploaded.
- **Read the route first.** A step-by-step list of turns shows before you set off.
- **Voice and calm.** Optional spoken guidance (a recording per arrival line when you add one, otherwise the
  browser's voice), and a Calm motion switch that turns off animation.
- **Install and go offline.** It can be installed to a home screen and opens without a connection once visited.

<p align="center">
  <img src="docs/brand/mood-switch.svg" alt="Four mood chips light up in turn. For Peaceful, Solitude and Scenic the recommended route is the peaceful one on side streets, 42 minutes. For Efficient it switches to the fastest route, 38 minutes. The weights bar and the map change with each mood." width="100%">
</p>

## The brand

### The idea

> **Find your own pace.**

A journey is not only a distance and a time. It is also how it feels to make it. QuietMap treats that feeling as
something a map can respect: you set the pace, and the route follows.

- **Purpose.** To make comfort a normal thing to ask a map for, so that a good route is one that suits the person
  walking it.
- **Promise.** *Navigation that values how a journey feels, not only how fast it is.*
- **Who it is for.** Anyone who would take a calmer way if they knew it was there. The demo places reflect everyday
  trips: a metro station, a park, a garden, the zoo and a hospital, where the app's own note says "Appointments are
  easier after a calm walk".

### Principles

| Principle | What it means in the product |
|---|---|
| **Comfort comes first** | Peaceful is the default mood, and noise and crowds carry 70% of its weight. Speed still counts: the Efficient mood puts 70% on time. |
| **You decide** | A mood is a journey preference, not a diagnosis. You can change it any time from the chip on the map. |
| **Safe before quiet** | Safety and legal access are checked before any score, so a quiet route can never win at the expense of either. |
| **Honest** | Simulated scores are labelled as simulated, and the limits are listed in this README. |
| **Calm to use** | Nothing in the wording rushes you. Buttons are large, focus is always visible, and motion respects the reduced-motion setting. |

### Identity

<p align="center">
  <img src="docs/brand/identity.svg" alt="QuietMap brand board. The mark is a pin holding a leaf on a deep forest tile. The name QuietMap is set in Lora with Map in sage, above the line Find your own pace. Six colours: Deep Forest, Soft Sage, Forest Mist, Warm Ivory, Earth Sand and Quiet Blue. Headings use Lora and the interface uses Inter." width="100%">
</p>

- **The mark** is a pin that holds a leaf: a destination, and the calm of getting there.
- **The name** joins the two ideas. *Quiet* is the feeling, *Map* is the tool, and "Map" is set in a lighter sage so Quiet leads.
- **The colours** come from a forest in soft light. Deep Forest for text and the main action, Soft Sage and Forest Mist
  for calm surfaces, Warm Ivory for the page, Earth Sand for pins, and Quiet Blue for the fast route, kept quiet.
- **The type** pairs Lora for names and big moments with Inter for the interface, so scores read at a glance.
- **The voice** is short, warm and plain, with no exclamation marks and no pressure. In the app it sounds like this:

  > Find your own pace.
  > Comfort comes first.
  > You've arrived. Take your time.
  > How calm did this journey feel?

- **The rating** is five leaves, not five stars.

## How it works, in plain words

<p align="center">
  <img src="docs/brand/how-it-works.svg" alt="Four steps in a row, each highlighted in turn: 1 Pick a mood, 2 Choose two places, 3 Compare routes with the best match recommended, 4 Walk it calmly." width="100%">
</p>

Behind step 3, QuietMap treats the neighbourhood as a web of streets and looks for the gentlest path through it.

<p align="center">
  <img src="docs/brand/street-graph.svg" alt="A map of real Al Malaz streets. First the streets become a web of junctions. Then each street is coloured by how loud it is, from green to brown. Then a search spreads out from the start until it reaches the destination and draws the gentlest path." width="100%">
</p>

1. **The map becomes a web.** Every junction is a dot and every street a link. Al Malaz has 2,475 junctions and
   3,564 streets, taken from OpenStreetMap.
2. **Every street gets a score.** Noise, crowding and greenery. In the demo these are estimated from the type of road,
   how close it is to busy places and how much of it runs through parks. They are not measurements.
3. **Your mood sets what matters.** A mood is just a list of how much you care about each thing:

<p align="center">
  <img src="docs/mood-weights.svg" alt="Stacked bars showing how Peaceful, Solitude, Scenic and Efficient weigh noise, crowds, time and greenery" width="720">
</p>

4. **The app finds the gentlest path.** It spreads out from the start, always extending the cheapest way so far, until
   it reaches the destination. Then it shows you the best match and why.

For the maths, see [For developers](#for-developers).

## App tour

Every screen has a working Back button, and the mood can be changed in place from the chip on the map screens. *End
journey* on the navigation screen returns to the map, and *Return to map* on arrival starts the next trip from the
place you just reached.

```mermaid
flowchart LR
    W["1 · Welcome"] --> I["2 · Intro"] --> M["3 · Mood"] --> E["4 · Explore"] --> R["5 · Routes"] --> N["6 · Navigate"] --> A["7 · Arrive"]
    classDef screen fill:#DDE5D8,stroke:#243D31,color:#243D31
    class W,I,M,E,R,N,A screen
```

<table>
  <tr>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/01-welcome.png" alt="Welcome screen: QuietMap, find your own pace" width="170"><br>
      <sub><b>1 · Welcome</b><br>"Find your own pace."</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/02-intro.png" alt="Introduction screen explaining comfort-first navigation" width="170"><br>
      <sub><b>2 · Introduction</b><br>The idea: comfort before speed.</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/03-mood.png" alt="Mood screen with four mood cards and the weights of the selected mood" width="170"><br>
      <sub><b>3 · Mood</b><br>Peaceful, Solitude, Scenic or Efficient, with the weights shown.</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/04-explore.jpg" alt="Map with the five demo places and the From and To pickers" width="170"><br>
      <sub><b>4 · Explore map</b><br>Pick From and To, or tap a marker.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/05-routes-peaceful.jpg" alt="Route comparison with the Peaceful route recommended for the Peaceful mood" width="170"><br>
      <sub><b>5 · Routes</b><br>The best match for the mood, with a "Why this one".</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/06-routes-efficient.jpg" alt="Same trip with the Efficient mood: the Fastest route is now recommended" width="170"><br>
      <sub><b>5 · Routes, other mood</b><br>Same trip, Efficient mood: the recommendation changes.</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/07-navigation.jpg" alt="Simulated navigation with the next turn, a progress bar and the remaining distance" width="170"><br>
      <sub><b>6 · Navigation</b><br>A simulated walker follows the route.</sub>
    </td>
    <td align="center" valign="top" width="25%">
      <img src="docs/screenshots/08-arrival.png" alt="Arrival summary with duration, distance, mood match and a five-leaf calm rating" width="170"><br>
      <sub><b>7 · Arrival</b><br>Summary and a five-leaf calm rating.</sub>
    </td>
  </tr>
</table>

<sub>Screenshots show the demo trip King Abdullah Park → Malaz Zoo on a phone-sized screen. Map data ©
[OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.</sub>

## Try it

The quickest way is the **[live demo](https://o1wg.github.io/QuietMap/)**. It runs entirely in your browser.

To run it yourself you need Node.js 22+.

```bash
npm install
npm run dev        # http://localhost:5173
```

No backend, database, API keys or accounts are needed. By default the only network requests the running app makes are
OpenStreetMap map tiles. If you turn on **Live conditions** (off by default), it also asks open-meteo.com for the weather
and air quality in Al Malaz; your position is not sent.

### Demo walkthrough (about 2 minutes)

1. **Welcome → Introduction** – read the idea; both screens have working Back/Continue.
2. **Mood** – pick Peaceful, Solitude, Scenic or Efficient. The weights it applies are shown under the cards.
3. **Explore map** – the origin starts at *Al Malaz Metro Station*. Choose a destination from the list **or tap a
   marker on the map** (the highlighted field is the one a tap will fill). Change mood any time with the chip at the top.
4. **Route comparison** – routes are worked out on the spot from the street network: *Fastest*, a *Peaceful* route,
   a *Balanced* in-between when the map offers one, and a route *Tuned for you* when the engine finds one that beats
   all of those for your mood. The best match is pre-selected and tagged *Recommended*. **Switch mood from the chip
   and watch the routes and the recommendation change.** Tap a card (or a line on the map) to highlight a different
   route. Where the map has no quieter way, fewer routes are shown and the screen says so.
5. **Navigation** – a simulated walker follows the route (about 2 minutes). Pause/resume, end the journey, or use
   **Skip to arrival**.
   **Use my location** switches from the simulated walker to your real GPS position: progress follows where you actually
   are on the route, you are told if you wander more than 40 m off it, and you arrive within 25 m of the end. It asks
   for location permission each visit and your position never leaves the device. Needs HTTPS (or localhost).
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

---

## For developers

Everything above is the short version. The rest of this page is the detail.

### Scripts

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run typecheck  # TypeScript only
npm test           # unit tests (vitest)
npm run check      # typecheck + tests + build, the same as CI
```

To refresh the screenshots in this README after changing the UI (the dev server must be running; needs Node 22+,
internet and Edge or Chrome):

```bash
node scripts/capture-screenshots.mjs
```

To redraw the animated pictures (they are generated from the app's own streets and routes, so run this after changing
the graph or the routing):

```bash
node scripts/build-readme-art.mjs
```

### Deploying

Every push to `main` builds the app and publishes it to GitHub Pages at <https://o1wg.github.io/QuietMap/>
(`.github/workflows/deploy.yml`). The build uses `--base=/QuietMap/` because Pages serves the project under that path.
To deploy a fork, turn on **Settings → Pages → Source: GitHub Actions** once, and change the base to your repository's
name. Any static host works too: run `npm run build` and upload `dist/`.

### How the mood model works

Each route carries four normalised scores (0–100, higher is better): **noise comfort**, **crowd comfort**,
**travel efficiency**, **greenery**. A mood is a set of weights over those four scores:

<details>
<summary>The weights as a table</summary>

| Mood | Noise | Crowd | Efficiency | Greenery |
|---|---:|---:|---:|---:|
| Peaceful | 40% | 30% | 20% | 10% |
| Solitude | 25% | 45% | 25% | 5% |
| Scenic | 20% | 10% | 10% | 60% |
| Efficient | 10% | 10% | 70% | 10% |

</details>

`compatibility = Σ (attribute × weight)`, rounded. The route with the highest score is recommended (ties go to the
more efficient, then the shorter route). It is deterministic: no AI service, no randomness at run time.

Same trip, different mood: switching the mood chip re-scores the routes and can move the recommendation.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/screenshots/05-routes-peaceful.jpg" alt="Peaceful mood: the Peaceful route is recommended" width="230"><br>
      <sub><b>Mood: Peaceful</b><br>The quiet route wins.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/screenshots/06-routes-efficient.jpg" alt="Efficient mood: the Fastest route is recommended" width="230"><br>
      <sub><b>Mood: Efficient</b><br>The fastest route wins.</sub>
    </td>
  </tr>
</table>

**Hard constraints come first.** Every route has `safe` and `legalAccess` flags; `scoreRoutes()` in
[`src/utils/scoring.ts`](src/utils/scoring.ts) removes any route failing either before scores are compared, so a quiet
route can never be recommended at the expense of safety or legal access. Moods express a *journey preference*, not a
psychological assessment.

### How routes are found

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

From a trip to a recommendation:

```mermaid
flowchart TD
    A["A* search over the Al Malaz street graph<br/>with different comfort weights"] --> C["Candidate routes: Fastest, Peaceful,<br/>Balanced, Tuned for you<br/>(near-duplicates dropped)"]
    C --> H{"Safe and<br/>legally accessible?"}
    H -- "no" --> X["Removed, never recommended"]
    H -- "yes" --> S["Score with the mood's weights<br/>Σ attribute × weight"]
    S --> K["Rank (ties: faster, then shorter)"]
    K --> B["Recommended route<br/>+ 'Why this one'"]
    classDef step fill:#DDE5D8,stroke:#243D31,color:#243D31
    classDef stop fill:#F5E3D6,stroke:#8A4B2A,color:#5A2E17
    classDef win fill:#243D31,stroke:#243D31,color:#F5F3E9
    class A,C,H,S,K step
    class X stop
    class B win
```

### Project structure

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
scripts/capture-screenshots.mjs  regenerates docs/screenshots/ from the running dev server
scripts/build-readme-art.mjs     regenerates the animated pictures in docs/brand/
docs/                         README images: brand/ (animated SVG art), screenshots/, mood-weights.svg
```

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet + OpenStreetMap tiles, Lucide icons, self-hosted
Lora and Inter fonts (`@fontsource`). Nothing else.

#### Where the data comes from

```mermaid
flowchart LR
    subgraph devtime ["Once, at development time"]
        direction TB
        OVP["OpenStreetMap<br/>Overpass API"] --> GEN["scripts/generate-graph.mjs"] --> JSON["graph.generated.json<br/>Al Malaz walking network"]
    end
    subgraph runtime ["At run time, in the browser"]
        direction TB
        APP["React app<br/>A* routing, scoring, simulated walk"]
        TILES["OpenStreetMap map tiles"] -.->|"the only network requests"| APP
    end
    devtime -->|"bundled into the build"| runtime
```

### Design system

The look is described in [The brand](#the-brand). In code: Deep Forest `#243D31`, Soft Sage `#87A98C`, Forest Mist
`#DDE5D8`, Warm Ivory `#F5F3E9`, Earth Sand `#CBAD85`, Quiet Blue `#8293AD`. The pale palette colours are too light for
text or thin map lines, so darker tints of the same hues (`sage-ink`, `sand-ink`, `quiet-ink`, `muted`) are used where
contrast matters. Headings use Lora, interface text uses Inter, spacing follows an 8px rhythm, interactive targets are
at least 44–48px, focus rings are always visible, and `prefers-reduced-motion` is respected. Map tiles are
desaturated slightly so the palette stays dominant and route lines stay readable.

### Data and limitations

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
- **Walking only**, at 3.6, 4.5 or 5.4 km/h (Slow, Normal or Brisk). Distances and times are estimates from the route
  geometry.
- **Navigation is simulated by default.** The walker moves along the polyline at a fixed accelerated speed; turn
  prompts come from the route data. **Use my location** follows your real GPS position instead, but there is no
  rerouting: if you go more than 40 m off the route you are told, and progress waits until you are back on it. Spoken
  guidance is optional and uses the browser's own voice.
- **The README pictures show real data.** The streets and routes in the animated pictures are the app's own, for the
  trip Al Malaz Metro Station → Malaz Zoo. The animation is illustrative: the walkers and the search wave show the idea,
  not a recording of the app.
- The tile server is OpenStreetMap's public one, which is fine for a demo (the live site uses it) but not for real
  traffic. Swap `TILE_URL` in `src/components/MapView.tsx` for a hosted provider before sending many people to it.
- **Saved trips and ratings stay on this device.** Up to six saved trips and the last fifty rated walks are kept in the
  browser's storage, never uploaded. "Erase everything" removes them.
- Left out on purpose (outside the MVP): accounts, backend, social features, chatbots, external AI, live crowd or noise
  data and payments.

## Attribution

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, rendered with
[Leaflet](https://leafletjs.com). Attribution is shown on every map. Icons: [Lucide](https://lucide.dev) (ISC).
Fonts: Lora and Inter (SIL OFL) via Fontsource. The Lora font is embedded in some README pictures under the same
licence.

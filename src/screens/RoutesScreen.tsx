import { Check, ChevronLeft, ChevronUp, Footprints, Share2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, IconButton } from '../components/Button'
import { DemoNote } from '../components/DemoNote'
import { MapLayout } from '../components/MapLayout'
import { MapView, type MapRoute } from '../components/MapView'
import { MoodSwitcher } from '../components/MoodSwitcher'
import { RouteCard } from '../components/RouteCard'
import { PLACE_BY_ID } from '../data/places'
import { getRoutesBetween } from '../data/routes'
import type { Mood, Route } from '../types'
import { ROUTE_STYLE } from '../utils/display'
import { buildPath, pointAt, toLatLngs } from '../utils/geo'
import { scoreRoutes } from '../utils/scoring'
import { tripUrl } from '../utils/share'

// Fraction along each line where its name tag sits, so tags rarely overlap.
const LABEL_AT = { fastest: 0.2, balanced: 0.4, tuned: 0.6, peaceful: 0.8 } as const

interface RoutesScreenProps {
  mood: Mood
  originId: string
  destinationId: string
  onMood: (m: Mood) => void
  onBack: () => void
  onStart: (route: Route, score: number) => void
}

export function RoutesScreen({ mood, originId, destinationId, onMood, onBack, onStart }: RoutesScreenProps) {
  // Computed in the browser by A* over the walking network; the mood-tuned route changes with the mood.
  const routes = useMemo(() => getRoutesBetween(originId, destinationId, mood), [originId, destinationId, mood])
  const scored = useMemo(() => scoreRoutes(routes, mood), [routes, mood])
  // Best match first, so the recommendation is always at the top of the list.
  const ordered = useMemo(() => [...scored].sort((a, b) => b.score - a.score), [scored])
  const recommended = scored.find((s) => s.recommended)
  const fastest = routes.find((r) => r.kind === 'fastest')

  // The recommendation is pre-selected and follows the mood until the user picks a route.
  const [picked, setPicked] = useState<string | null>(null)
  const selectedId = picked && scored.some((s) => s.route.id === picked) ? picked : (recommended?.route.id ?? null)
  const selected = scored.find((s) => s.route.id === selectedId)

  const [expanded, setExpanded] = useState(true)

  const mapRoutes = useMemo<MapRoute[]>(
    () =>
      scored.map(({ route }) => {
        const path = buildPath(route)
        return {
          id: route.id,
          points: toLatLngs(route.coords),
          color: ROUTE_STYLE[route.kind].color,
          label: ROUTE_STYLE[route.kind].label,
          labelAt: pointAt(route, path, path.total * LABEL_AT[route.kind]).pos,
        }
      }),
    [scored],
  )
  const fitPoints = useMemo(() => mapRoutes.flatMap((r) => r.points), [mapRoutes])
  const places = useMemo(() => [PLACE_BY_ID[originId], PLACE_BY_ID[destinationId]], [originId, destinationId])

  const origin = PLACE_BY_ID[originId]
  const destination = PLACE_BY_ID[destinationId]

  const [copied, setCopied] = useState(false)
  const shareTrip = async () => {
    const link = tripUrl({ from: originId, to: destinationId, mood })
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      window.prompt('Copy this link', link) // clipboard blocked: let them copy by hand
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const changeMood = (m: Mood) => {
    setPicked(null)
    onMood(m)
  }

  return (
    <MapLayout
      label="Compare routes"
      topBar={
        <>
          <span className="pointer-events-auto">
            <IconButton label="Back to map" onClick={onBack}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </IconButton>
          </span>
          <MoodSwitcher mood={mood} onChange={changeMood} />
        </>
      }
      map={(insets) => (
        <MapView
          places={places}
          originId={originId}
          destinationId={destinationId}
          routes={mapRoutes}
          selectedRouteId={selectedId}
          onRouteClick={setPicked}
          fitPoints={fitPoints}
          fitKey={`routes-${originId}-${destinationId}`}
          insets={insets}
          showLabels={false}
        />
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-3 lg:pt-6">
          <div className="min-w-0">
            <p className="m-0 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <Footprints className="size-3.5" aria-hidden="true" />
              Walking · best match first
            </p>
            <h1 className="m-0 mt-1 font-serif text-[1.35rem] font-semibold leading-tight">
              {origin.name} <span className="text-muted">to</span> {destination.name}
            </h1>
          </div>
          <button
            type="button"
            aria-label="Copy a link to this trip"
            onClick={shareTrip}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-forest transition hover:bg-mist"
          >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
            <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            aria-label={expanded ? 'Show fewer routes' : 'Show all routes'}
            aria-expanded={expanded}
            onClick={() => setExpanded((e) => !e)}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-forest transition hover:bg-mist lg:hidden"
          >
            <ChevronUp className={`size-5 transition ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Route options"
          className="qm-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pb-3 pt-1"
        >
          {ordered.map((item) => (
            <RouteCard
              key={item.route.id}
              item={item}
              fastest={fastest}
              mood={mood}
              selected={item.route.id === selectedId}
              hidden={!expanded && item.route.id !== selectedId}
              onSelect={() => setPicked(item.route.id)}
            />
          ))}
          {routes.length === 1 && (
            <DemoNote className="pt-1">
              The map data shows no quieter way between these two places, so only one route is offered.
            </DemoNote>
          )}
          <DemoNote className="pt-1" />
        </div>

        <div className="flex gap-3 border-t border-line bg-ivory px-5 pb-5 pt-3">
          <Button
            variant="secondary"
            full={false}
            className="px-5"
            onClick={onBack}
            icon={<ChevronLeft className="size-5" aria-hidden="true" />}
          >
            Back
          </Button>
          <Button disabled={!selected} onClick={() => selected && onStart(selected.route, selected.score)}>
            Start journey
          </Button>
        </div>
      </div>
    </MapLayout>
  )
}

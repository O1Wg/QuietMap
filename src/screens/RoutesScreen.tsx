import { Bookmark, Check, ChevronLeft, ChevronUp, Footprints, Hourglass, Share2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, IconButton } from '../components/Button'
import { Directions } from '../components/Directions'
import { DemoNote } from '../components/DemoNote'
import { MapLayout } from '../components/MapLayout'
import { MapView, type MapRoute } from '../components/MapView'
import { UnitsToggle } from '../components/UnitsToggle'
import { PaceToggle } from '../components/PaceToggle'
import { MoodSwitcher } from '../components/MoodSwitcher'
import { RouteCard } from '../components/RouteCard'
import { MOOD_BY_ID } from '../data/moods'
import { tr } from '../i18n'
import { PLACE_BY_ID } from '../data/places'
import { getRoutesBetween } from '../data/routes'
import type { Mood, Route } from '../types'
import { ROUTE_STYLE } from '../utils/display'
import { buildPath, pointAt, toLatLngs } from '../utils/geo'
import { scoreRoutes } from '../utils/scoring'
import { tripUrl } from '../utils/share'
import { getPace } from '../utils/pace'
import { isSaved, toggleTrip } from '../utils/saved'

// Fraction along each line where its name tag sits, so tags rarely overlap.
const LABEL_AT = { fastest: 0.2, balanced: 0.4, limit: 0.5, tuned: 0.65, peaceful: 0.8 } as const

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
  // null = no limit. Otherwise the most extra minutes the user will accept over the fastest walk.
  const [extraMin, setExtraMin] = useState<number | null>(null)
  // The custom mood's weights can change without `mood` changing, so they are part of what routes depend on.
  const weightsKey = JSON.stringify(MOOD_BY_ID[mood].weights)
  // Changing pace changes every duration, so routes are rebuilt (tick forces the re-render).
  const [paceTick, setPaceTick] = useState(0)
  const pace = `${getPace()}-${paceTick}`
  const routes = useMemo(
    () => getRoutesBetween(originId, destinationId, mood, extraMin),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [originId, destinationId, mood, extraMin, weightsKey, pace],
  )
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

  // Saved-ness depends on the mood too, so it is re-read on every render; `bump` just forces one after toggling.
  const [, bump] = useState(0)
  const saved = isSaved({ from: originId, to: destinationId, mood })
  const [copied, setCopied] = useState(false)
  const shareTrip = async () => {
    const link = tripUrl({ from: originId, to: destinationId, mood })
    try {
      // On phones this opens the system share sheet (messages, WhatsApp, ...); elsewhere the link is copied.
      if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: 'QuietMap', text: `${origin.name} ${tr('routes.to')} ${destination.name}`, url: link })
        return
      }
      await navigator.clipboard.writeText(link)
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return // the share sheet was closed: nothing to do
      window.prompt(tr('routes.copyPrompt'), link) // clipboard blocked: let them copy by hand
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
      label={tr('routes.label')}
      topBar={
        <>
          <span className="pointer-events-auto">
            <IconButton label={tr('routes.backToMap')} onClick={onBack}>
              <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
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
              {tr('routes.subtitle')}
            </p>
            <h1 className="m-0 mt-1 font-serif text-[1.35rem] font-semibold leading-tight">
              {origin.name} <span className="text-muted">{tr('routes.to')}</span> {destination.name}
            </h1>
            <span className="sr-only" aria-live="polite">{tr('routes.count', { n: routes.length })}</span>
          </div>
          <button
            type="button"
            aria-label={saved ? tr('routes.unsaveLabel') : tr('routes.saveLabel')}
            aria-pressed={saved}
            onClick={() => {
              toggleTrip({ from: originId, to: destinationId, mood })
              bump((n) => n + 1)
            }}
            className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line px-2.5 text-xs sm:px-3 font-semibold text-forest transition hover:bg-mist"
          >
            <Bookmark className={`size-4 ${saved ? 'fill-sage' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">{saved ? tr('routes.saved') : tr('routes.save')}</span>
          </button>
          <button
            type="button"
            aria-label={tr('routes.shareLabel')}
            onClick={shareTrip}
            className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line px-2.5 text-xs sm:px-3 font-semibold text-forest transition hover:bg-mist"
          >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
            <span className="hidden sm:inline" aria-live="polite">{copied ? tr('routes.copied') : tr('routes.share')}</span>
          </button>
          <button
            type="button"
            aria-label={expanded ? tr('routes.showFewer') : tr('routes.showAll')}
            aria-expanded={expanded}
            onClick={() => setExpanded((e) => !e)}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-forest transition hover:bg-mist lg:hidden"
          >
            <ChevronUp className={`size-5 transition ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 pb-2">
          <PaceToggle onChange={() => { setPicked(null); setPaceTick((n) => n + 1) }} />
          <div className="mt-2">
            <UnitsToggle onChange={() => setPaceTick((n) => n + 1)} />
          </div>
        </div>

        <div className="px-5 pb-2">
          {extraMin == null ? (
            <button
              type="button"
              onClick={() => setExtraMin(6)}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-3.5 text-xs font-semibold text-forest transition hover:bg-mist"
            >
              <Hourglass className="size-4" aria-hidden="true" />
              {tr('routes.limit')}
            </button>
          ) : (
            <div className="rounded-2xl bg-paper px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="extra-min" className="text-[13px] font-semibold text-forest">
                  {tr('routes.accept')} <span className="font-serif text-base">{tr('routes.acceptMin', { n: extraMin })}</span>
                </label>
                <button
                  type="button"
                  onClick={() => setExtraMin(null)}
                  className="text-xs font-semibold text-muted underline-offset-2 hover:underline"
                >
                  {tr('routes.removeLimit')}
                </button>
              </div>
              <input
                id="extra-min"
                type="range"
                min={0}
                max={20}
                step={1}
                value={extraMin}
                onChange={(e) => {
                  setPicked(null)
                  setExtraMin(Number(e.target.value))
                }}
                aria-valuetext={tr('routes.extraValue', { n: extraMin })}
                className="mt-2 h-6 w-full accent-[#2e5e43]"
              />
              <div className="flex justify-between text-[11px] text-muted" aria-hidden="true">
                <span>{tr('routes.sameTime')}</span>
                <span>{tr('routes.max')}</span>
              </div>
            </div>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label={tr('routes.options')}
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
          {selected && <Directions key={selected.route.id} route={selected.route} />}
          {routes.length === 1 && (
            <DemoNote className="pt-1">
              {extraMin == null
                ? tr('routes.noQuieter')
                : tr('routes.noQuieterWithin', { n: extraMin })}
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
            icon={<ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />}
          >
            {tr('common.back')}
          </Button>
          <Button disabled={!selected} onClick={() => selected && onStart(selected.route, selected.score)}>
            {tr('routes.start')}
          </Button>
        </div>
      </div>
    </MapLayout>
  )
}

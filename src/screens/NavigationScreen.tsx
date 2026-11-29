import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  CornerUpLeft,
  CornerUpRight,
  FastForward,
  Flag,
  FlaskConical,
  Pause,
  Play,
  Undo2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../components/Button'
import { MapLayout } from '../components/MapLayout'
import { MapView, type MapRoute } from '../components/MapView'
import { PLACE_BY_ID } from '../data/places'
import type { ManeuverType, Route } from '../types'
import { ROUTE_STYLE } from '../utils/display'
import { formatClock, formatDistance, formatDuration } from '../utils/format'
import { buildPath, nextManeuver, pointAt, toLatLngs } from '../utils/geo'
import { useMediaQuery } from '../utils/useMediaQuery'

interface NavigationScreenProps {
  route: Route
  onEnd: () => void
  onArrive: () => void
}

/** The whole simulated walk takes about this long, whatever the route length. */
const SIM_SECONDS = 42
const WALK_M_PER_MIN = 75

const TURN: Record<ManeuverType, { text: string; icon: LucideIcon }> = {
  left: { text: 'Turn left', icon: CornerUpLeft },
  right: { text: 'Turn right', icon: CornerUpRight },
  'slight-left': { text: 'Bear left', icon: ArrowUpLeft },
  'slight-right': { text: 'Bear right', icon: ArrowUpRight },
  'sharp-left': { text: 'Sharp left', icon: CornerUpLeft },
  'sharp-right': { text: 'Sharp right', icon: CornerUpRight },
  straight: { text: 'Continue straight', icon: ArrowUp },
  uturn: { text: 'Make a U-turn', icon: Undo2 },
}

export function NavigationScreen({ route, onEnd, onArrive }: NavigationScreenProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const path = useMemo(() => buildPath(route), [route])
  const style = ROUTE_STYLE[route.kind]
  const destination = PLACE_BY_ID[route.to]

  const [travelled, setTravelled] = useState(0)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const distRef = useRef(0)
  const startedAt = useRef(Date.now())

  // --- simulation loop --------------------------------------------------------------------
  useEffect(() => {
    if (paused || done) return
    const speed = path.total / SIM_SECONDS
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      // real elapsed time, capped so a long background pause never makes the walker jump far
      const dt = Math.min(1, (now - last) / 1000)
      last = now
      distRef.current = Math.min(path.total, distRef.current + speed * dt)
      setTravelled(distRef.current)
      if (distRef.current >= path.total) {
        setDone(true)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, done, path.total])

  // after reaching the end, linger a moment so the arrival banner is seen
  useEffect(() => {
    if (!done) return
    const t = window.setTimeout(onArrive, 1400)
    return () => window.clearTimeout(t)
  }, [done, onArrive])

  const skipToArrival = () => {
    distRef.current = path.total
    setTravelled(path.total)
    setDone(true)
  }

  // --- derived values --------------------------------------------------------------------
  const { pos, index } = pointAt(route, path, travelled)
  const trail = useMemo(() => {
    const pts = toLatLngs(route.coords.slice(0, index + 1))
    pts.push(pos)
    return pts
  }, [route.coords, index, pos])

  const next = nextManeuver(route, path, travelled)
  const following = useMemo(() => {
    const i = route.steps.findIndex((m) => m === next.maneuver)
    return i >= 0 ? route.steps[i + 1] : undefined
  }, [route.steps, next.maneuver])

  const remaining = Math.max(0, path.total - travelled)
  const progress = path.total ? travelled / path.total : 0
  const minutesLeft = remaining / WALK_M_PER_MIN
  const arriveBy = new Date(startedAt.current + route.durationMin * 60_000)

  const turn = next.maneuver ? TURN[next.maneuver.type] : null
  const BannerIcon = done ? Flag : (turn?.icon ?? Flag)
  const bannerText = done
    ? `You've arrived at ${destination.name}`
    : turn
      ? `${turn.text}${next.maneuver?.name ? ` onto ${next.maneuver.name}` : ''}`
      : `Continue to ${destination.name}`
  const bannerDistance = done ? '' : formatDistance(next.distanceTo)
  const thenText = !done && following ? TURN[following.type].text.toLowerCase() : null

  const mapRoutes = useMemo<MapRoute[]>(
    () => [{ id: route.id, points: toLatLngs(route.coords), color: style.color }],
    [route, style.color],
  )

  return (
    <MapLayout
      label="Navigation"
      stackTopBar
      topInset={isDesktop ? 120 : 164}
      topBar={
        <>
          <div
            className="on-dark pointer-events-auto rounded-[22px] bg-forest px-4 py-3 text-ivory shadow-soft"
            role="group"
            aria-label="Next direction"
          >
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ivory/12">
                <BannerIcon className="size-7" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="m-0 font-serif text-xl font-semibold leading-tight">{bannerText}</p>
                {bannerDistance && <p className="m-0 mt-0.5 text-sm text-ivory/80">in {bannerDistance}</p>}
              </div>
            </div>
            {thenText && (
              <p className="m-0 mt-2 border-t border-ivory/15 pt-2 text-xs text-ivory/75">Then {thenText}</p>
            )}
          </div>
          <p className="pointer-events-auto m-0 inline-flex w-fit items-center gap-1.5 self-start rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-forest shadow-soft">
            <FlaskConical className="size-3.5" aria-hidden="true" />
            Demo: simulated navigation, not real GPS
          </p>
        </>
      }
      map={(insets) => (
        <MapView
          places={[PLACE_BY_ID[route.to]]}
          destinationId={route.to}
          routes={mapRoutes}
          selectedRouteId={route.id}
          position={pos}
          trail={trail}
          follow
          followZoom={17}
          fitKey={`nav-${route.id}`}
          insets={insets}
          controlsTop={isDesktop ? 76 : 172}
        />
      )}
    >
      <div className="flex flex-col gap-4 px-5 pb-5 pt-3">
        <span className="sr-only" aria-live="polite">
          {bannerText}
        </span>

        <div>
          <div className="flex items-baseline justify-between text-xs font-semibold text-muted">
            <span>{style.label} route</span>
            <span>{Math.round(progress * 100)}% there</span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist"
            role="progressbar"
            aria-label="Journey progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <div className="h-full rounded-full" style={{ width: `${progress * 100}%`, background: style.color }} />
          </div>
        </div>

        <dl className="m-0 grid grid-cols-3 gap-2 text-center">
          {[
            ['Remaining', formatDistance(remaining)],
            ['Time left', formatDuration(Math.ceil(minutesLeft))],
            ['Arrive by', formatClock(arriveBy)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-paper px-2 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</dt>
              <dd className="m-0 mt-1 font-serif text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {confirmEnd ? (
          <div className="rounded-2xl bg-mist p-4 animate-fade" role="alertdialog" aria-label="End journey?">
            <p className="m-0 text-sm font-semibold">End this journey?</p>
            <p className="m-0 mt-1 text-sm text-muted">You'll return to the map.</p>
            <div className="mt-3 flex gap-3">
              <Button variant="secondary" onClick={() => setConfirmEnd(false)}>
                Keep going
              </Button>
              <Button onClick={onEnd}>End journey</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:gap-3">
            <Button
              variant="secondary"
              className="whitespace-nowrap px-4"
              disabled={done}
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              icon={paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
            >
              {paused ? 'Resume' : 'Pause'}
            </Button>
            <Button
              variant="secondary"
              className="whitespace-nowrap px-4"
              onClick={() => setConfirmEnd(true)}
              icon={<X className="size-5" aria-hidden="true" />}
            >
              End journey
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <p className="m-0 text-xs leading-relaxed text-muted">
            Simulated movement, sped up.
          </p>
          <button
            type="button"
            onClick={skipToArrival}
            disabled={done}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-forest underline-offset-2 hover:bg-mist hover:underline disabled:opacity-40"
          >
            <FastForward className="size-4" aria-hidden="true" />
            Skip to arrival
          </button>
        </div>
      </div>
    </MapLayout>
  )
}

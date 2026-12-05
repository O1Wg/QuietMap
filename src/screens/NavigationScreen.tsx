import { getWalkSpeed } from '../routing/cost'
import {
  FastForward,
  Flag,
  FlaskConical,
  LocateFixed,
  Navigation,
  Pause,
  Play,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../components/Button'
import { MapLayout } from '../components/MapLayout'
import { MapView, type MapRoute } from '../components/MapView'
import { PLACE_BY_ID } from '../data/places'
import { tr } from '../i18n'
import type { ManeuverType, Route } from '../types'
import { ROUTE_STYLE, TURN_ICON } from '../utils/display'
import { formatClock, formatDistance, formatDuration } from '../utils/format'
import { buildPath, nextManeuver, pointAt, toLatLngs } from '../utils/geo'
import { ARRIVE_M, gpsSupported, MAX_ACCURACY_M, OFF_ROUTE_M, projectOnRoute } from '../utils/gps'
import { useMediaQuery } from '../utils/useMediaQuery'
import { buzzArrive, buzzTurn, hapticsSupported, loadHapticsPref, saveHapticsPref } from '../utils/haptics'
import { loadVoicePref, saveVoicePref, speak, speakClip, stopSpeaking, voiceSupported } from '../utils/voice'

interface NavigationScreenProps {
  route: Route
  onEnd: () => void
  onArrive: () => void
}

/** The whole simulated walk takes about this long, whatever the route length. */
const SIM_SECONDS = 42
/** A turn is announced once, when the walker comes this close to it. */
const ANNOUNCE_M = 150

const turnText = (type: ManeuverType) => tr(`turn.${type}`)

export function NavigationScreen({ route, onEnd, onArrive }: NavigationScreenProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const path = useMemo(() => buildPath(route), [route])
  const style = ROUTE_STYLE[route.kind]
  const destination = PLACE_BY_ID[route.to]

  const [travelled, setTravelled] = useState(0)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const canSpeak = voiceSupported()
  const [voiceOn, setVoiceOn] = useState(() => canSpeak && loadVoicePref())
  const announced = useRef<unknown>(null)
  const canBuzz = hapticsSupported()
  const [buzzOn, setBuzzOn] = useState(() => canBuzz && loadHapticsPref())
  const buzzed = useRef<unknown>(null)
  const distRef = useRef(0)
  // Real GPS instead of the simulated walk. Never remembered between visits: it asks for permission each time.
  const canGps = gpsSupported()
  const [gpsOn, setGpsOn] = useState(false)
  const [gpsStatus, setGpsStatus] = useState<'waiting' | 'ok' | 'denied' | 'unavailable'>('waiting')
  const [realPos, setRealPos] = useState<[number, number] | null>(null)
  const [offRoute, setOffRoute] = useState<number | null>(null)
  const startedAt = useRef(Date.now())

  // --- simulation loop --------------------------------------------------------------------
  useEffect(() => {
    if (paused || done || gpsOn) return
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
  }, [paused, done, gpsOn, path.total])

  // --- real GPS ----------------------------------------------------------------------------
  useEffect(() => {
    if (!gpsOn || done) return
    setGpsStatus('waiting')
    const id = navigator.geolocation.watchPosition(
      (p) => {
        if (p.coords.accuracy > MAX_ACCURACY_M) return // too vague to trust
        const { latitude: lat, longitude: lng } = p.coords
        setRealPos([lat, lng])
        setGpsStatus('ok')
        const { along, off } = projectOnRoute(route, path, lat, lng)
        setOffRoute(off > OFF_ROUTE_M ? off : null)
        if (off > OFF_ROUTE_M) return // keep the last good progress until you are back on the route
        distRef.current = along
        setTravelled(along)
        if (path.total - along <= ARRIVE_M) setDone(true)
      },
      (err) => setGpsStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [gpsOn, done, route, path])

  const toggleGps = () => {
    if (gpsOn) {
      setGpsOn(false)
      setRealPos(null)
      setOffRoute(null)
      distRef.current = travelled // carry on from here in the demo
    } else {
      setPaused(false)
      setGpsOn(true)
    }
  }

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
  const { pos: routePos, index } = pointAt(route, path, travelled)
  const pos = gpsOn && realPos ? realPos : routePos
  const trail = useMemo(() => {
    const pts = toLatLngs(route.coords.slice(0, index + 1))
    pts.push(routePos)
    return pts
  }, [route.coords, index, routePos])

  const next = nextManeuver(route, path, travelled)
  const following = useMemo(() => {
    const i = route.steps.findIndex((m) => m === next.maneuver)
    return i >= 0 ? route.steps[i + 1] : undefined
  }, [route.steps, next.maneuver])

  const remaining = Math.max(0, path.total - travelled)
  const progress = path.total ? travelled / path.total : 0
  const minutesLeft = remaining / getWalkSpeed()
  const arriveBy = new Date(startedAt.current + route.durationMin * 60_000)

  const turn = next.maneuver ? turnText(next.maneuver.type) : null
  const BannerIcon = done ? Flag : (next.maneuver ? TURN_ICON[next.maneuver.type] : Flag)
  const bannerText = done
    ? tr('nav.arrivedAt', { place: destination.name })
    : turn
      ? next.maneuver?.name
        ? tr('nav.onto', { turn, name: next.maneuver.name })
        : turn
      : tr('nav.continueTo', { place: destination.name })
  const bannerDistance = done ? '' : formatDistance(next.distanceTo)
  const thenText = !done && following ? turnText(following.type).toLowerCase() : null

  // --- voice guidance ----------------------------------------------------------------------
  // Lower-case only the instruction, not a street name inside it.
  const sayCurrent = () => {
    const m = next.maneuver
    const text = m
      ? m.name
        ? tr('nav.onto', { turn: turnText(m.type).toLowerCase(), name: m.name })
        : turnText(m.type).toLowerCase()
      : bannerText
    speak(tr('voice.say', { dist: formatDistance(next.distanceTo), text }))
  }

  useEffect(() => {
    if (!voiceOn) return
    if (paused) {
      stopSpeaking()
      return
    }
    if (done) {
      if (announced.current !== 'arrived') {
        announced.current = 'arrived'
        speakClip(`arrived-${destination.id}`, tr('nav.arrivedAt', { place: destination.name }))
      }
      return
    }
    const m = next.maneuver
    if (!m || announced.current === m || next.distanceTo > ANNOUNCE_M) return
    announced.current = m // each turn is announced once
    sayCurrent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceOn, paused, done, next.maneuver, next.distanceTo])

  // Vibration cue: one pulse when a turn is close, three when you arrive. Each happens once.
  useEffect(() => {
    if (!buzzOn || paused) return
    if (done) {
      if (buzzed.current !== 'arrived') {
        buzzed.current = 'arrived'
        buzzArrive()
      }
      return
    }
    const m = next.maneuver
    if (!m || buzzed.current === m || next.distanceTo > ANNOUNCE_M) return
    buzzed.current = m
    buzzTurn()
  }, [buzzOn, paused, done, next.maneuver, next.distanceTo])

  // Stop talking when leaving the screen, except for the arrival line, which should finish.
  useEffect(
    () => () => {
      if (announced.current !== 'arrived') stopSpeaking()
    },
    [],
  )

  const toggleVoice = () => {
    const on = !voiceOn
    setVoiceOn(on)
    saveVoicePref(on)
    if (!on) {
      stopSpeaking()
      return
    }
    if (next.maneuver && !done) {
      announced.current = next.maneuver // confirm it works now, without repeating it a moment later
      sayCurrent()
    }
  }

  const mapRoutes = useMemo<MapRoute[]>(
    () => [{ id: route.id, points: toLatLngs(route.coords), color: style.color }],
    [route, style.color],
  )

  return (
    <MapLayout
      label={tr('nav.label')}
      stackTopBar
      topInset={isDesktop ? 120 : 164}
      topBar={
        <>
          <div
            className="on-dark pointer-events-auto rounded-[22px] bg-forest px-4 py-3 text-ivory shadow-soft"
            role="group"
            aria-label={tr('nav.next')}
          >
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ivory/12">
                <BannerIcon className="size-7" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="m-0 font-serif text-xl font-semibold leading-tight">{bannerText}</p>
                {bannerDistance && <p className="m-0 mt-0.5 text-sm text-ivory/80">{tr('nav.in', { dist: bannerDistance })}</p>}
              </div>
            </div>
            {thenText && (
              <p className="m-0 mt-2 border-t border-ivory/15 pt-2 text-xs text-ivory/75">{tr('nav.then', { turn: thenText })}</p>
            )}
          </div>
          <p className="pointer-events-auto m-0 inline-flex w-fit items-center gap-1.5 self-start rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-forest shadow-soft">
            {gpsOn ? <Navigation className="size-3.5" aria-hidden="true" /> : <FlaskConical className="size-3.5" aria-hidden="true" />}
            {gpsOn ? tr('gps.live') : tr('nav.demo')}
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
        {gpsOn && !done && (
          <p
            role="status"
            className={`m-0 rounded-2xl px-4 py-3 text-sm font-semibold ${offRoute != null || gpsStatus === 'denied' || gpsStatus === 'unavailable' ? 'bg-sand text-forest' : 'bg-mist text-forest'}`}
          >
            {gpsStatus === 'denied'
              ? tr('gps.denied')
              : gpsStatus === 'unavailable'
                ? tr('gps.unavailable')
                : offRoute != null
                  ? tr('gps.off', { dist: formatDistance(offRoute) })
                  : gpsStatus === 'waiting'
                    ? tr('gps.waiting')
                    : tr('gps.following')}
          </p>
        )}

        <div>
          <div className="flex items-baseline justify-between text-xs font-semibold text-muted">
            <span>{tr('nav.routeLabel', { label: style.label })}</span>
            <span>{tr('nav.there', { n: Math.round(progress * 100) })}</span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist"
            role="progressbar"
            aria-label={tr('nav.progress')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <div className="h-full rounded-full" style={{ width: `${progress * 100}%`, background: style.color }} />
          </div>
        </div>

        <dl className="m-0 grid grid-cols-3 gap-2 text-center">
          {[
            [tr('nav.remaining'), formatDistance(remaining)],
            [tr('nav.timeLeft'), formatDuration(Math.ceil(minutesLeft))],
            [tr('nav.arriveBy'), formatClock(arriveBy)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-paper px-2 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</dt>
              <dd className="m-0 mt-1 font-serif text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {confirmEnd ? (
          <div className="rounded-2xl bg-mist p-4 animate-fade" role="alertdialog" aria-label={tr('nav.endTitle')}>
            <p className="m-0 text-sm font-semibold">{tr('nav.endAsk')}</p>
            <p className="m-0 mt-1 text-sm text-muted">{tr('nav.endBody')}</p>
            <div className="mt-3 flex gap-3">
              <Button variant="secondary" onClick={() => setConfirmEnd(false)}>
                {tr('nav.keepGoing')}
              </Button>
              <Button onClick={onEnd}>{tr('nav.end')}</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:gap-3">
            <Button
              variant="secondary"
              className="whitespace-nowrap px-4"
              disabled={done || gpsOn}
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              icon={paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
            >
              {paused ? tr('nav.resume') : tr('nav.pause')}
            </Button>
            <Button
              variant="secondary"
              className="whitespace-nowrap px-4"
              onClick={() => setConfirmEnd(true)}
              icon={<X className="size-5" aria-hidden="true" />}
            >
              {tr('nav.end')}
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <p className="m-0 text-xs leading-relaxed text-muted">{gpsOn ? tr('gps.note') : tr('nav.sim')}</p>
          {canBuzz && (
            <button
              type="button"
              onClick={() => {
                const on = !buzzOn
                setBuzzOn(on)
                saveHapticsPref(on)
                if (on) buzzTurn() // confirm it works
              }}
              aria-pressed={buzzOn}
              aria-label={tr('haptics.label')}
              title={tr('haptics.label')}
              className={`grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-mist ${buzzOn ? 'text-forest' : 'text-muted'}`}
            >
              <Vibrate className={`size-4 ${buzzOn ? '' : 'opacity-50'}`} aria-hidden="true" />
            </button>
          )}
          {canSpeak && (
            <button
              type="button"
              onClick={toggleVoice}
              aria-pressed={voiceOn}
              aria-label={tr('voice.label')}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-forest transition hover:bg-mist"
            >
              {voiceOn ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
              {voiceOn ? tr('voice.on') : tr('voice.off')}
            </button>
          )}
          {canGps && (
            <button
              type="button"
              onClick={toggleGps}
              aria-pressed={gpsOn}
              disabled={done}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-forest transition hover:bg-mist disabled:opacity-40"
            >
              <LocateFixed className="size-4" aria-hidden="true" />
              {gpsOn ? tr('gps.stop') : tr('gps.use')}
            </button>
          )}
          {!gpsOn && (
          <button
            type="button"
            onClick={skipToArrival}
            disabled={done}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-forest underline-offset-2 hover:bg-mist hover:underline disabled:opacity-40"
          >
            <FastForward className="size-4" aria-hidden="true" />
            {tr('nav.skip')}
          </button>
          )}
        </div>
      </div>
    </MapLayout>
  )
}

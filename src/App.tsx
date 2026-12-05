import { Fragment, Suspense, lazy, useCallback, useEffect, useState, type ReactNode } from 'react'
import { tr, useLang } from './i18n'
import { loadLastMood, saveLastMood } from './utils/lastMood'
import { readSharedTrip, tripUrl } from './utils/share'
import { IntroScreen } from './screens/IntroScreen'
import { MoodScreen } from './screens/MoodScreen'
import { WelcomeScreen } from './screens/WelcomeScreen'
import type { JourneySummary, Mood, Route, Screen } from './types'

// The map, the walking network and the router are large, so those screens load when first needed.
const loaders = {
  explore: () => import('./screens/ExploreScreen'),
  routes: () => import('./screens/RoutesScreen'),
  navigation: () => import('./screens/NavigationScreen'),
  arrival: () => import('./screens/ArrivalScreen'),
}
const ExploreScreen = lazy(() => loaders.explore().then((m) => ({ default: m.ExploreScreen })))
const RoutesScreen = lazy(() => loaders.routes().then((m) => ({ default: m.RoutesScreen })))
const NavigationScreen = lazy(() => loaders.navigation().then((m) => ({ default: m.NavigationScreen })))
const ArrivalScreen = lazy(() => loaders.arrival().then((m) => ({ default: m.ArrivalScreen })))

// Once the first screen has shown, fetch the rest quietly so later steps (and offline use) are instant.
if (typeof window !== 'undefined') {
  const prefetch = () => Object.values(loaders).forEach((load) => void load().catch(() => undefined))
  window.addEventListener('load', () => (window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1500)))(prefetch))
}

/**
 * Application flow:
 * Welcome → Introduction → Mood → Explore map → Route comparison → Navigation → Arrival
 * All state lives here; screens are plain components that receive props.
 */
export default function App() {
  // The language is read here so a switch re-renders; the screen below is keyed by it, so every label
  // (map pins included) is rebuilt. The state stays in this component, so no progress is lost.
  const lang = useLang()
  // A shared link (?from=&to=&mood=) opens straight on the route comparison.
  const [shared] = useState(() => readSharedTrip())
  const [screen, setScreen] = useState<Screen>(shared ? 'routes' : 'welcome')
  const [mood, setMood] = useState<Mood | null>(shared?.mood ?? loadLastMood())
  const [originId, setOriginId] = useState<string | null>(shared?.from ?? 'metro')
  const [destinationId, setDestinationId] = useState<string | null>(shared?.to ?? null)
  // Routes are computed on demand, so the journey carries the route it started with.
  const [journey, setJourney] = useState<(JourneySummary & { route: Route }) | null>(null)

  const go = useCallback((s: Screen) => {
    setScreen(s)
    window.scrollTo(0, 0)
  }, [])

  const activeMood: Mood = mood ?? 'peaceful'
  // A returning visitor finds their mood already picked (they still see the mood screen and can change it).
  // Only a mood the user picks is remembered, never one that arrived through a shared link.
  const chooseMood = useCallback((m: Mood) => {
    setMood(m)
    saveLastMood(m)
  }, [])
  const route = journey?.route
  const handleArrive = useCallback(() => go('arrival'), [go])

  // Guard against reaching a screen without the state it needs (e.g. after a reload).
  let current: Screen = screen
  if (current === 'routes' && !(originId && destinationId)) current = 'explore'
  if ((current === 'navigation' || current === 'arrival') && !(route && journey)) current = 'explore'

  // Keep the address bar a shareable link while comparing routes, and clean otherwise.
  useEffect(() => {
    const trip = current === 'routes' && originId && destinationId ? { from: originId, to: destinationId, mood: activeMood } : null
    window.history.replaceState(null, '', tripUrl(trip))
  }, [current, originId, destinationId, activeMood])

  // Escape steps back on the planning screens (never during a walk, where ending it needs a confirmation).
  useEffect(() => {
    const back: Partial<Record<Screen, Screen>> = { intro: 'welcome', mood: 'intro', explore: 'mood', routes: 'explore' }
    const target = back[current]
    if (!target) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      const el = e.target as HTMLElement | null
      if (el && ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) return
      go(target)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, go])

  const renderScreen = (): ReactNode => {
  switch (current) {
    case 'welcome':
      return <WelcomeScreen onNext={() => go('intro')} />

    case 'intro':
      return <IntroScreen onNext={() => go('mood')} onBack={() => go('welcome')} />

    case 'mood':
      return <MoodScreen mood={mood} onSelect={chooseMood} onNext={() => go('explore')} onBack={() => go('intro')} />

    case 'explore':
      return (
        <ExploreScreen
          mood={activeMood}
          originId={originId}
          destinationId={destinationId}
          onMood={chooseMood}
          onOrigin={setOriginId}
          onDestination={setDestinationId}
          onFind={() => go('routes')}
          onBack={() => go('mood')}
        />
      )

    case 'routes':
      if (!originId || !destinationId) return null
      return (
        <RoutesScreen
          mood={activeMood}
          originId={originId}
          destinationId={destinationId}
          onMood={chooseMood}
          onBack={() => go('explore')}
          onStart={(r, score) => {
            setJourney({ routeId: r.id, score, durationMin: r.durationMin, distanceM: r.distanceM, route: r })
            go('navigation')
          }}
        />
      )

    case 'navigation':
      if (!route) return null
      return (
        <NavigationScreen
          key={route.id}
          route={route}
          onEnd={() => {
            setJourney(null)
            go('explore')
          }}
          onArrive={handleArrive}
        />
      )

    case 'arrival':
      if (!journey || !route) return null
      return (
        <ArrivalScreen
          mood={activeMood}
          originId={route.from}
          destinationId={route.to}
          routeKind={route.kind}
          summary={journey}
          onReturn={() => {
            // the place we just reached becomes the next starting point
            setOriginId(route.to)
            setDestinationId(null)
            setJourney(null)
            go('explore')
          }}
        />
      )
  }
  }

  return (
    <Fragment key={lang}>
      <a href="#main-content" className="skip-link">
        {tr('a11y.skip')}
      </a>
      <Suspense fallback={<div className="min-h-dvh bg-ivory" aria-busy="true" />}>{renderScreen()}</Suspense>
    </Fragment>
  )
}

import { useCallback, useState } from 'react'
import { ROUTES } from './data/routes'
import { ArrivalScreen } from './screens/ArrivalScreen'
import { ExploreScreen } from './screens/ExploreScreen'
import { IntroScreen } from './screens/IntroScreen'
import { MoodScreen } from './screens/MoodScreen'
import { NavigationScreen } from './screens/NavigationScreen'
import { RoutesScreen } from './screens/RoutesScreen'
import { WelcomeScreen } from './screens/WelcomeScreen'
import type { JourneySummary, Mood, Screen } from './types'

/**
 * Application flow:
 * Welcome → Introduction → Mood → Explore map → Route comparison → Navigation → Arrival
 * All state lives here; screens are plain components that receive props.
 */
export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [mood, setMood] = useState<Mood | null>(null)
  const [originId, setOriginId] = useState<string | null>('metro')
  const [destinationId, setDestinationId] = useState<string | null>(null)
  const [journey, setJourney] = useState<(JourneySummary & { score: number }) | null>(null)

  const go = useCallback((s: Screen) => {
    setScreen(s)
    window.scrollTo(0, 0)
  }, [])

  const activeMood: Mood = mood ?? 'peaceful'
  const route = journey ? ROUTES.find((r) => r.id === journey.routeId) : undefined
  const handleArrive = useCallback(() => go('arrival'), [go])

  // Guard against reaching a screen without the state it needs (e.g. after a reload).
  let current: Screen = screen
  if (current === 'routes' && !(originId && destinationId)) current = 'explore'
  if ((current === 'navigation' || current === 'arrival') && !(route && journey)) current = 'explore'

  switch (current) {
    case 'welcome':
      return <WelcomeScreen onNext={() => go('intro')} />

    case 'intro':
      return <IntroScreen onNext={() => go('mood')} onBack={() => go('welcome')} />

    case 'mood':
      return <MoodScreen mood={mood} onSelect={setMood} onNext={() => go('explore')} onBack={() => go('intro')} />

    case 'explore':
      return (
        <ExploreScreen
          mood={activeMood}
          originId={originId}
          destinationId={destinationId}
          onMood={setMood}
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
          onMood={setMood}
          onBack={() => go('explore')}
          onStart={(routeId, score) => {
            const r = ROUTES.find((x) => x.id === routeId)
            if (!r) return
            setJourney({ routeId, score, durationMin: r.durationMin, distanceM: r.distanceM })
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
          destinationId={route.to}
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

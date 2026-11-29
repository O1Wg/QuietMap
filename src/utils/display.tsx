import {
  Flower2,
  Hospital,
  Leaf,
  PawPrint,
  Scale,
  Timer,
  TrainFront,
  Trees,
  UserRound,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { Mood, PlaceKind, Route, RouteKind } from '../types'
import { MOOD_BY_ID } from '../data/moods'
import { band } from './scoring'

export const MOOD_ICON: Record<Mood, LucideIcon> = {
  peaceful: Wind,
  solitude: UserRound,
  scenic: Trees,
  efficient: Timer,
}

export const PLACE_ICON: Record<PlaceKind, LucideIcon> = {
  transit: TrainFront,
  park: Trees,
  zoo: PawPrint,
  garden: Flower2,
  health: Hospital,
}

/** Route colours are darker tints of the palette so lines stay legible on the map. */
export const ROUTE_STYLE: Record<
  RouteKind,
  { label: string; color: string; icon: LucideIcon; tagline: string }
> = {
  fastest: { label: 'Fastest', color: '#52668a', icon: Zap, tagline: 'Shortest time' },
  balanced: { label: 'Balanced', color: '#8a6a3c', icon: Scale, tagline: 'Quiet streets' },
  peaceful: { label: 'Peaceful', color: '#2e5e43', icon: Leaf, tagline: 'Greenest path' },
}

/** One-sentence description of what a route is like (always grounded in its data). */
export function explainRoute(route: Route, fastest: Route | undefined): string {
  const extra = fastest ? route.durationMin - fastest.durationMin : 0
  const extraText = extra > 0 ? `${extra} min longer than the fastest` : 'no extra time'
  switch (route.kind) {
    case 'fastest':
      return 'The most direct walk, mostly along main streets. Quickest, but with more traffic noise and busier crossings.'
    case 'balanced':
      return `Swaps main roads for quieter side streets where it can, ${extraText}. A good middle ground.`
    case 'peaceful':
      return route.via
        ? `Detours through ${route.via} and calmer streets, ${extraText}. Quietest and greenest, though park paths can have people.`
        : `Keeps to the greenest, calmest streets available, ${extraText}. Quietest and most pleasant surroundings.`
  }
}

/** Why a route scores well for the chosen mood: the attribute contributing the most. */
export function reasonFor(route: Route, mood: Mood): string {
  const w = MOOD_BY_ID[mood].weights
  const attrs = route.attributes
  const parts: { label: string; value: number; contribution: number; weight: number }[] = [
    { label: 'noise comfort', value: attrs.noise, contribution: attrs.noise * w.noise, weight: w.noise },
    { label: 'crowd comfort', value: attrs.crowd, contribution: attrs.crowd * w.crowd, weight: w.crowd },
    { label: 'short travel time', value: attrs.efficiency, contribution: attrs.efficiency * w.efficiency, weight: w.efficiency },
    { label: 'greenery', value: attrs.greenery, contribution: attrs.greenery * w.greenery, weight: w.greenery },
  ]
  parts.sort((a, b) => b.contribution - a.contribution)
  const top = parts[0]
  return `${MOOD_BY_ID[mood].title} weighs ${top.label} most (${Math.round(top.weight * 100)}%), and this route rates ${band(top.value).toLowerCase()} on it.`
}

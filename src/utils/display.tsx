import {
  Flower2,
  Hospital,
  Hourglass,
  Leaf,
  PawPrint,
  Scale,
  SlidersHorizontal,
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
  custom: SlidersHorizontal,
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
  tuned: { label: 'Tuned for you', color: '#6c5a86', icon: SlidersHorizontal, tagline: 'Built for your mood' },
  limit: { label: 'Within your limit', color: '#a0563a', icon: Hourglass, tagline: 'Calmest inside your time' },
}

/** How much of a route is on main roads, stated only when the route data carries it. */
function mainRoadNote(route: Route): string {
  const pct = route.mainRoadPct
  if (pct == null) return ''
  return pct === 0 ? ' It avoids main roads entirely.' : ` ${pct}% of it follows main roads.`
}

/** One-sentence description of what a route is like (always grounded in its data). */
export function explainRoute(route: Route, fastest: Route | undefined): string {
  const extra = fastest ? route.durationMin - fastest.durationMin : 0
  const extraText = extra > 0 ? `${extra} min longer than the fastest` : 'no extra time'
  switch (route.kind) {
    case 'fastest':
      return `The most direct walk.${mainRoadNote(route)} Quickest, but it makes no effort to avoid noise or crowds.`
    case 'balanced':
      return `Trades a little time for quieter side streets, ${extraText}.${mainRoadNote(route)} A good middle ground.`
    case 'peaceful':
      return route.via
        ? `Detours through ${route.via} and calmer streets, ${extraText}.${mainRoadNote(route)} Park paths can have people.`
        : `Keeps to the quietest, greenest streets available, ${extraText}.${mainRoadNote(route)}`
    case 'limit':
      return `The calmest walk this map offers inside your +${route.limitMin ?? extra} min limit (this one is ${extraText}).${mainRoadNote(route)}`
    case 'tuned': {
      const mood = MOOD_BY_ID[route.mood ?? 'peaceful'].title.toLowerCase()
      return `Worked out street by street for your ${mood} mood, ${extraText}.${mainRoadNote(route)}${route.via ? ` It passes through ${route.via}.` : ''}`
    }
  }
}

/**
 * The trade in one line against the fastest walk: what it costs and what you gain.
 * Returns null for the fastest route itself, or when there is nothing honest to say.
 */
export function tradeOff(route: Route, fastest: Route | undefined): { cost: string; gains: string[] } | null {
  if (!fastest || route.id === fastest.id) return null
  const extra = Math.round(route.durationMin - fastest.durationMin)
  const cost = extra > 0 ? `+${extra} min` : extra < 0 ? `${-extra} min faster` : 'Same time'

  const gains: string[] = []
  if (route.mainRoadPct != null && fastest.mainRoadPct != null) {
    const drop = fastest.mainRoadPct - route.mainRoadPct
    if (drop >= 5) gains.push(`${drop}% less on main roads`)
  }
  const noise = route.attributes.noise - fastest.attributes.noise
  if (noise >= 5) gains.push(`${noise} pts quieter`)
  const crowd = route.attributes.crowd - fastest.attributes.crowd
  if (crowd >= 5) gains.push(`${crowd} pts less crowded`)
  const green = route.attributes.greenery - fastest.attributes.greenery
  if (green >= 5) gains.push(`${green} pts greener`)
  return { cost, gains }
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

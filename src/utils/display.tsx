import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  CornerUpLeft,
  CornerUpRight,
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
  Undo2,
  UserRound,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { ManeuverType, Mood, PlaceKind, Route, RouteKind } from '../types'
import { MOOD_BY_ID } from '../data/moods'
import { PLACES } from '../data/places'
import { tr, type MessageKey } from '../i18n'
import { en } from '../i18n/messages'
import { bandLabel } from './scoring'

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

/** Route colours are darker tints of the palette so lines stay legible on the map. Labels follow the language. */
const style = (kind: RouteKind, color: string, icon: LucideIcon) => ({
  color,
  icon,
  get label() {
    return tr(`route.${kind}` as MessageKey)
  },
})
export const ROUTE_STYLE: Record<RouteKind, { label: string; color: string; icon: LucideIcon }> = {
  fastest: style('fastest', '#52668a', Zap),
  balanced: style('balanced', '#8a6a3c', Scale),
  peaceful: style('peaceful', '#2e5e43', Leaf),
  tuned: style('tuned', '#6c5a86', SlidersHorizontal),
  limit: style('limit', '#a0563a', Hourglass),
}

/** Park and place names come from the map data in English; show the local name when we have one. */
function localName(name: string): string {
  for (const p of PLACES) {
    if (en[`place.${p.id}.name` as MessageKey] === name) return p.name
  }
  return name
}

/** How much of a route is on main roads, stated only when the route data carries it. */
function mainRoadNote(route: Route): string {
  const pct = route.mainRoadPct
  if (pct == null) return ''
  return pct === 0 ? tr('explain.avoidsMain') : tr('explain.mainPct', { pct })
}

/** One-sentence description of what a route is like (always grounded in its data). */
export function explainRoute(route: Route, fastest: Route | undefined): string {
  const extra = fastest ? route.durationMin - fastest.durationMin : 0
  const extraText = extra > 0 ? tr('explain.longer', { n: extra }) : tr('explain.noExtra')
  const note = mainRoadNote(route)
  const via = route.via ? localName(route.via) : ''
  switch (route.kind) {
    case 'fastest':
      return tr('explain.fastest', { note })
    case 'balanced':
      return tr('explain.balanced', { extra: extraText, note })
    case 'peaceful':
      return route.via ? tr('explain.peacefulVia', { via, extra: extraText, note }) : tr('explain.peaceful', { extra: extraText, note })
    case 'limit':
      return tr('explain.limit', { n: route.limitMin ?? extra, extra: extraText, note })
    case 'tuned': {
      const mood = MOOD_BY_ID[route.mood ?? 'peaceful'].title.toLowerCase()
      return tr('explain.tuned', { mood, extra: extraText, note, via: route.via ? tr('explain.tunedVia', { via }) : '' })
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
  const cost = extra > 0 ? tr('trade.plus', { n: extra }) : extra < 0 ? tr('trade.faster', { n: -extra }) : tr('trade.same')

  const gains: string[] = []
  if (route.mainRoadPct != null && fastest.mainRoadPct != null) {
    const drop = fastest.mainRoadPct - route.mainRoadPct
    if (drop >= 5) gains.push(tr('trade.mainRoads', { n: drop }))
  }
  const noise = route.attributes.noise - fastest.attributes.noise
  if (noise >= 5) gains.push(tr('trade.quieter', { n: noise }))
  const crowd = route.attributes.crowd - fastest.attributes.crowd
  if (crowd >= 5) gains.push(tr('trade.crowd', { n: crowd }))
  const green = route.attributes.greenery - fastest.attributes.greenery
  if (green >= 5) gains.push(tr('trade.greener', { n: green }))
  return { cost, gains }
}

/** Why a route scores well for the chosen mood: the attribute contributing the most. */
export function reasonFor(route: Route, mood: Mood): string {
  const w = MOOD_BY_ID[mood].weights
  const attrs = route.attributes
  const parts: { label: string; value: number; contribution: number; weight: number }[] = [
    { label: tr('why.noise'), value: attrs.noise, contribution: attrs.noise * w.noise, weight: w.noise },
    { label: tr('why.crowd'), value: attrs.crowd, contribution: attrs.crowd * w.crowd, weight: w.crowd },
    { label: tr('why.time'), value: attrs.efficiency, contribution: attrs.efficiency * w.efficiency, weight: w.efficiency },
    { label: tr('why.greenery'), value: attrs.greenery, contribution: attrs.greenery * w.greenery, weight: w.greenery },
  ]
  parts.sort((a, b) => b.contribution - a.contribution)
  const top = parts[0]
  return tr('why.sentence', {
    mood: MOOD_BY_ID[mood].title,
    label: top.label,
    pct: Math.round(top.weight * 100),
    band: bandLabel(top.value).toLowerCase(),
  })
}

/** Turn icons show the real direction, so they are not mirrored in right-to-left layouts. */
export const TURN_ICON: Record<ManeuverType, LucideIcon> = {
  left: CornerUpLeft,
  right: CornerUpRight,
  'slight-left': ArrowUpLeft,
  'slight-right': ArrowUpRight,
  'sharp-left': CornerUpLeft,
  'sharp-right': CornerUpRight,
  straight: ArrowUp,
  uturn: Undo2,
}

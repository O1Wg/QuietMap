import type { MoodDefinition } from '../types'

type Weights = MoodDefinition['weights']

/**
 * Mood weights (each row sums to 1). Compatibility is the weighted sum of a route's
 * normalised attributes — see utils/scoring.ts. Moods describe the way a user wants
 * a journey to feel; they are preferences, not a psychological assessment.
 */
export const MOODS: MoodDefinition[] = [
  {
    id: 'peaceful',
    title: 'Peaceful',
    description: 'Minimize noise and stimulation.',
    weights: { noise: 0.4, crowd: 0.3, efficiency: 0.2, greenery: 0.1 },
  },
  {
    id: 'solitude',
    title: 'Solitude',
    description: 'Prefer fewer people and less activity.',
    weights: { noise: 0.25, crowd: 0.45, efficiency: 0.25, greenery: 0.05 },
  },
  {
    id: 'scenic',
    title: 'Scenic',
    description: 'Prioritize greenery and pleasant surroundings.',
    weights: { noise: 0.2, crowd: 0.1, efficiency: 0.1, greenery: 0.6 },
  },
  {
    id: 'efficient',
    title: 'Efficient',
    description: 'Prioritize travel time while considering comfort.',
    weights: { noise: 0.1, crowd: 0.1, efficiency: 0.7, greenery: 0.1 },
  },
  {
    id: 'custom',
    title: 'Custom',
    description: 'Set how much each thing matters to you.',
    weights: { noise: 0.4, crowd: 0.3, efficiency: 0.2, greenery: 0.1 },
  },
]

export const MOOD_BY_ID = Object.fromEntries(MOODS.map((m) => [m.id, m])) as Record<
  MoodDefinition['id'],
  MoodDefinition
>

/* ---------- the custom mood ---------- */

/** How much each thing matters, 0-10. The custom weights are these, scaled to sum to 1. */
export type Importance = Record<keyof Weights, number>

export const IMPORTANCE_MAX = 10
export const DEFAULT_IMPORTANCE: Importance = { noise: 4, crowd: 3, efficiency: 2, greenery: 1 }
const STORAGE_KEY = 'quietmap.custom-mood.v1'
const KEYS = ['noise', 'crowd', 'efficiency', 'greenery'] as const

const clampInt = (v: unknown) => Math.max(0, Math.min(IMPORTANCE_MAX, Math.round(Number(v) || 0)))

export function weightsFrom(i: Importance): Weights {
  const total = KEYS.reduce((s, k) => s + i[k], 0)
  if (total <= 0) return { noise: 0.25, crowd: 0.25, efficiency: 0.25, greenery: 0.25 }
  return { noise: i.noise / total, crowd: i.crowd / total, efficiency: i.efficiency / total, greenery: i.greenery / total }
}

let current: Importance = readStored()

function readStored(): Importance {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const p = raw ? (JSON.parse(raw) as Partial<Importance>) : null
    if (p) return { noise: clampInt(p.noise), crowd: clampInt(p.crowd), efficiency: clampInt(p.efficiency), greenery: clampInt(p.greenery) }
  } catch {
    /* storage blocked or corrupt: use the default */
  }
  return { ...DEFAULT_IMPORTANCE }
}

MOOD_BY_ID.custom.weights = weightsFrom(current)

export const getCustomImportance = (): Importance => current

/**
 * Updates the custom mood everywhere (scoring and routing read MOOD_BY_ID).
 * It is remembered on this device unless `remember` is false, which a shared link uses so that
 * someone else's weights apply for this visit without replacing your own saved ones.
 */
export function setCustomImportance(next: Importance, remember = true): void {
  current = { noise: clampInt(next.noise), crowd: clampInt(next.crowd), efficiency: clampInt(next.efficiency), greenery: clampInt(next.greenery) }
  MOOD_BY_ID.custom.weights = weightsFrom(current)
  if (!remember) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    /* not kept; still works for this visit */
  }
}

/** "4,3,2,1" (noise, crowd, time, greenery) for share links. Returns null unless all four are valid. */
export function parseImportance(text: string | null): Importance | null {
  const parts = text?.split(',')
  if (!parts || parts.length !== 4 || parts.some((p) => !/^\d{1,2}$/.test(p))) return null
  const [noise, crowd, efficiency, greenery] = parts.map(clampInt)
  return { noise, crowd, efficiency, greenery }
}

export const formatImportance = (i: Importance) => KEYS.map((k) => i[k]).join(',')

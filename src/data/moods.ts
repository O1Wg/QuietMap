import type { MoodDefinition } from '../types'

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
]

export const MOOD_BY_ID = Object.fromEntries(MOODS.map((m) => [m.id, m])) as Record<
  MoodDefinition['id'],
  MoodDefinition
>

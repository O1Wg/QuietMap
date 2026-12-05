import { MOOD_BY_ID } from '../data/moods'
import type { Mood } from '../types'

const KEY = 'quietmap.mood.v1'

/** The mood chosen on the last visit, if it is still a valid one. */
export function loadLastMood(): Mood | null {
  try {
    const stored = window.localStorage.getItem(KEY)
    return stored && stored in MOOD_BY_ID ? (stored as Mood) : null
  } catch {
    return null
  }
}

export function saveLastMood(mood: Mood): void {
  try {
    window.localStorage.setItem(KEY, mood)
  } catch {
    /* not remembered */
  }
}

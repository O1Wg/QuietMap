import { setWalkSpeed } from '../routing/cost'

export type Pace = 'slow' | 'normal' | 'brisk'

/** Metres per minute: 3.6, 4.5 and 5.4 km/h. */
export const PACE_SPEED: Record<Pace, number> = { slow: 60, normal: 75, brisk: 90 }
export const PACES: Pace[] = ['slow', 'normal', 'brisk']

const KEY = 'quietmap.pace.v1'
let current: Pace = 'normal'

try {
  const stored = window.localStorage.getItem(KEY)
  if (stored === 'slow' || stored === 'brisk') current = stored
} catch {
  /* blocked storage: normal pace */
}
setWalkSpeed(PACE_SPEED[current])

export const getPace = (): Pace => current

export function setPace(next: Pace): void {
  current = next
  setWalkSpeed(PACE_SPEED[next])
  try {
    window.localStorage.setItem(KEY, next)
  } catch {
    /* not remembered; still applies for this visit */
  }
}

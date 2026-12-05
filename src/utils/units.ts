export type Units = 'metric' | 'imperial'
const KEY = 'quietmap.units.v1'
let current: Units = 'metric'

try {
  if (window.localStorage.getItem(KEY) === 'imperial') current = 'imperial'
} catch {
  /* blocked storage: metric */
}

export const getUnits = (): Units => current

export function setUnits(next: Units): void {
  current = next
  try {
    window.localStorage.setItem(KEY, next)
  } catch {
    /* not remembered; still applies for this visit */
  }
}

/**
 * Calm motion: no animations or map fly-overs. It starts from the system's "reduce motion" setting and can
 * be switched here too, so it works even when the system setting can't be changed.
 */
const KEY = 'quietmap.calm.v1'

function detect(): boolean {
  try {
    const stored = window.localStorage.getItem(KEY)
    if (stored === 'on' || stored === 'off') return stored === 'on'
  } catch {
    /* blocked storage: follow the system setting */
  }
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

let calm = detect()
const apply = () => document.documentElement.setAttribute('data-calm', calm ? 'on' : 'off')
apply()

export const isCalm = (): boolean => calm

export function setCalm(on: boolean): void {
  calm = on
  apply()
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* not remembered; still applies for this visit */
  }
}

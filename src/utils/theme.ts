/** Light or dark appearance. Starts from the system setting and can be switched in the app. */
export type Theme = 'light' | 'dark'
const KEY = 'quietmap.theme.v1'

function detect(): Theme {
  try {
    const stored = window.localStorage.getItem(KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* blocked storage: follow the system setting */
  }
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

let current = detect()
function apply() {
  document.documentElement.setAttribute('data-theme', current)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', current === 'dark' ? '#15211b' : '#F5F3E9')
}
apply()

export const getTheme = (): Theme => current

export function setTheme(next: Theme): void {
  current = next
  apply()
  try {
    window.localStorage.setItem(KEY, next)
  } catch {
    /* not remembered; still applies for this visit */
  }
}

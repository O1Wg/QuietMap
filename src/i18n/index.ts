import { useSyncExternalStore } from 'react'
import { ar, en, type MessageKey } from './messages'

export type Lang = 'en' | 'ar'
export type { MessageKey }

const STORAGE_KEY = 'quietmap.lang.v1'
const DICTIONARIES: Record<Lang, Record<MessageKey, string>> = { en, ar }
const listeners = new Set<() => void>()

function detect(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang')
    if (fromUrl === 'ar' || fromUrl === 'en') return fromUrl
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'ar' || stored === 'en') return stored
  } catch {
    /* blocked storage: fall through to the browser language */
  }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en'
}

let current: Lang = detect()

/** Keeps the page's language, reading direction and title in step with the chosen language. */
function applyDocument(lang: Lang) {
  const root = document.documentElement
  root.lang = lang
  root.dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.title = DICTIONARIES[lang]['doc.title']
}
applyDocument(current)

export const getLang = (): Lang => current
export const isRtl = (): boolean => current === 'ar'

export function setLang(next: Lang): void {
  if (next === current) return
  current = next
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* not remembered; still applies for this visit */
  }
  applyDocument(next)
  listeners.forEach((l) => l())
}

/** Looks up a message in the current language and fills in `{name}` values. */
export function tr(key: MessageKey, vars?: Record<string, string | number>): string {
  const text = DICTIONARIES[current][key] ?? en[key]
  return vars
    ? text.replace(/\{(\w+)(?:\|(\w+))?\}/g, (whole, name: string, filter?: string) => {
        if (!(name in vars)) return whole
        return filter === 'min' ? minutes(Number(vars[name])) : String(vars[name])
      })
    : text
}

/**
 * "N minutes" with correct Arabic number agreement: 1 is singular, 2 is dual, 3-10 take the plural,
 * and 11 and up take the singular again. English just uses "min".
 */
function minutes(n: number): string {
  if (current !== 'ar') return `${n} min`
  if (n === 1) return 'دقيقة واحدة'
  if (n === 2) return 'دقيقتان'
  if (n >= 3 && n <= 10) return `${n} دقائق`
  return `${n} دقيقة`
}

/** Subscribes a component to language changes, so it re-renders when the language is switched. */
export function useLang(): Lang {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => current,
  )
}

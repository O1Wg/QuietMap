import { MOOD_BY_ID } from '../data/moods'
import { PLACE_BY_ID } from '../data/places'
import type { Mood } from '../types'
import { loadWalks, type RatedWalk } from './history'
import { loadTrips, type SavedTrip } from './saved'

/**
 * Export and import of what QuietMap keeps on this device, as a plain JSON file the person moves
 * themselves. Nothing is uploaded. Device-only settings (theme, calm motion, voice, haptics, live
 * conditions) and any location are deliberately left out.
 */

export const BACKUP_APP = 'quietmap'
export const BACKUP_VERSION = 1
export const MAX_BACKUP_BYTES = 100_000

const TRIPS_KEY = 'quietmap.trips.v1'
const WALKS_KEY = 'quietmap.walks.v1'
const MOOD_KEY = 'quietmap.mood.v1'
const CUSTOM_KEY = 'quietmap.custom-mood.v1'
const PACE_KEY = 'quietmap.pace.v1'
const UNITS_KEY = 'quietmap.units.v1'
const LANG_KEY = 'quietmap.lang.v1'

const MAX_TRIPS = 6
const MAX_WALKS = 50
const ROUTE_KINDS = ['fastest', 'balanced', 'peaceful', 'tuned', 'limit']
const IMPORTANCE_KEYS = ['noise', 'crowd', 'efficiency', 'greenery'] as const

export interface BackupSettings {
  mood?: Mood
  customMood?: Record<(typeof IMPORTANCE_KEYS)[number], number>
  pace?: 'slow' | 'normal' | 'brisk'
  units?: 'metric' | 'imperial'
  lang?: 'en' | 'ar'
}

export interface Backup {
  app: typeof BACKUP_APP
  version: typeof BACKUP_VERSION
  exportedAt: string
  trips: SavedTrip[]
  walks: RatedWalk[]
  settings: BackupSettings
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isMood = (v: unknown): v is Mood => typeof v === 'string' && Object.prototype.hasOwnProperty.call(MOOD_BY_ID, v)
const isPlace = (v: unknown): v is string => typeof v === 'string' && Object.prototype.hasOwnProperty.call(PLACE_BY_ID, v)

function cleanTrip(v: unknown): SavedTrip | null {
  if (!isObject(v) || !isPlace(v.from) || !isPlace(v.to) || !isMood(v.mood)) return null
  return { from: v.from, to: v.to, mood: v.mood }
}

function cleanWalk(v: unknown): RatedWalk | null {
  if (!isObject(v) || !isPlace(v.from) || !isPlace(v.to) || !isMood(v.mood)) return null
  const { routeKind, rating, at } = v
  if (typeof routeKind !== 'string' || !ROUTE_KINDS.includes(routeKind)) return null
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) return null
  if (typeof at !== 'number' || !Number.isFinite(at) || at <= 0) return null
  return { from: v.from, to: v.to, mood: v.mood, routeKind, rating, at }
}

function readString(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function cleanSettings(v: unknown): BackupSettings {
  const out: BackupSettings = {}
  if (!isObject(v)) return out
  if (isMood(v.mood)) out.mood = v.mood
  if (v.pace === 'slow' || v.pace === 'normal' || v.pace === 'brisk') out.pace = v.pace
  if (v.units === 'metric' || v.units === 'imperial') out.units = v.units
  if (v.lang === 'en' || v.lang === 'ar') out.lang = v.lang
  if (isObject(v.customMood)) {
    const c = v.customMood
    if (IMPORTANCE_KEYS.every((k) => typeof c[k] === 'number' && Number.isFinite(c[k] as number))) {
      const clamp = (n: unknown) => Math.max(0, Math.min(10, Math.round(n as number)))
      out.customMood = { noise: clamp(c.noise), crowd: clamp(c.crowd), efficiency: clamp(c.efficiency), greenery: clamp(c.greenery) }
    }
  }
  return out
}

function currentSettings(): BackupSettings {
  const settings: BackupSettings = {}
  const mood = readString(MOOD_KEY)
  if (isMood(mood)) settings.mood = mood
  const pace = readString(PACE_KEY)
  if (pace === 'slow' || pace === 'normal' || pace === 'brisk') settings.pace = pace
  const units = readString(UNITS_KEY)
  if (units === 'metric' || units === 'imperial') settings.units = units
  const lang = readString(LANG_KEY)
  if (lang === 'en' || lang === 'ar') settings.lang = lang
  try {
    const raw = readString(CUSTOM_KEY)
    if (raw) Object.assign(settings, cleanSettings({ customMood: JSON.parse(raw) }))
  } catch {
    /* corrupt custom mood: left out */
  }
  return settings
}

export function buildBackup(now: Date = new Date()): Backup {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    trips: loadTrips().map(cleanTrip).filter((t): t is SavedTrip => t !== null),
    walks: loadWalks().map(cleanWalk).filter((w): w is RatedWalk => w !== null),
    settings: currentSettings(),
  }
}

/** Reads a backup file's text. Returns null for anything that is not a valid QuietMap backup. Bad entries are dropped. */
export function parseBackup(text: string): Backup | null {
  if (text.length > MAX_BACKUP_BYTES) return null
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  if (!isObject(data) || data.app !== BACKUP_APP || data.version !== BACKUP_VERSION) return null
  const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : '',
    trips: list(data.trips).map(cleanTrip).filter((t): t is SavedTrip => t !== null),
    walks: list(data.walks).map(cleanWalk).filter((w): w is RatedWalk => w !== null),
    settings: cleanSettings(data.settings),
  }
}

const sameTrip = (a: SavedTrip, b: SavedTrip) => a.from === b.from && a.to === b.to && a.mood === b.mood
const sameWalk = (a: RatedWalk, b: RatedWalk) => a.from === b.from && a.to === b.to && a.routeKind === b.routeKind && a.at === b.at

/**
 * Merges a backup into this device: trips and ratings are added without duplicates (kept to the usual
 * six and fifty), and any setting in the file replaces the current one. Returns false if storage is blocked.
 */
export function applyBackup(backup: Backup): boolean {
  const trips: SavedTrip[] = []
  for (const t of [...loadTrips(), ...backup.trips]) if (!trips.some((x) => sameTrip(x, t))) trips.push(t)
  const walks: RatedWalk[] = []
  for (const w of [...loadWalks(), ...backup.walks]) if (!walks.some((x) => sameWalk(x, w))) walks.push(w)
  walks.sort((a, b) => a.at - b.at)

  const { settings } = backup
  try {
    window.localStorage.setItem(TRIPS_KEY, JSON.stringify(trips.slice(0, MAX_TRIPS)))
    window.localStorage.setItem(WALKS_KEY, JSON.stringify(walks.slice(-MAX_WALKS)))
    if (settings.mood) window.localStorage.setItem(MOOD_KEY, settings.mood)
    if (settings.customMood) window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(settings.customMood))
    if (settings.pace) window.localStorage.setItem(PACE_KEY, settings.pace)
    if (settings.units) window.localStorage.setItem(UNITS_KEY, settings.units)
    if (settings.lang) window.localStorage.setItem(LANG_KEY, settings.lang)
    return true
  } catch {
    return false
  }
}

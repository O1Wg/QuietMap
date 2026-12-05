/**
 * Live conditions for Al Malaz from Open-Meteo (free, no key, no account).
 * The request carries the fixed centre of the demo area, never the visitor's position.
 */
const CENTER = { lat: 24.667, lng: 46.731 }
const WEATHER_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${CENTER.lat}&longitude=${CENTER.lng}` +
  '&current=temperature_2m,apparent_temperature,uv_index&timezone=auto'
const AIR_URL =
  `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${CENTER.lat}&longitude=${CENTER.lng}` +
  '&current=us_aqi&timezone=auto'

export interface Conditions {
  tempC: number
  feelsC: number
  uv: number
  /** US AQI, or null when the air-quality service did not answer. */
  aqi: number | null
}

export type AirLevel = 'good' | 'moderate' | 'poor' | 'unhealthy'
export type Tip = 'hot' | 'uv' | 'air' | 'ok'

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** Reads the two Open-Meteo answers; returns null if the weather part is missing or malformed. */
export function parseConditions(weather: unknown, air: unknown): Conditions | null {
  const w = (weather as { current?: Record<string, unknown> } | null)?.current
  const tempC = num(w?.temperature_2m)
  const feelsC = num(w?.apparent_temperature)
  const uv = num(w?.uv_index)
  if (tempC == null || feelsC == null || uv == null) return null
  const aqi = num((air as { current?: Record<string, unknown> } | null)?.current?.us_aqi)
  return { tempC, feelsC, uv, aqi }
}

export function airLevel(aqi: number): AirLevel {
  if (aqi <= 50) return 'good'
  if (aqi <= 100) return 'moderate'
  if (aqi <= 150) return 'poor'
  return 'unhealthy'
}

/** The one thing worth telling a walker, most pressing first. */
export function tipFor(c: Conditions): Tip {
  if (c.aqi != null && c.aqi > 100) return 'air'
  if (c.feelsC >= 38) return 'hot'
  if (c.uv >= 8) return 'uv'
  return 'ok'
}

let cache: { at: number; value: Conditions } | null = null
const FRESH_MS = 10 * 60 * 1000

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(String(res.status))
  return res.json()
}

/** Fetches current conditions (cached for 10 minutes). Throws when offline or the service is down. */
export async function fetchConditions(): Promise<Conditions> {
  if (cache && Date.now() - cache.at < FRESH_MS) return cache.value
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 6000)
  try {
    const [weather, air] = await Promise.all([
      getJson(WEATHER_URL, ctl.signal),
      getJson(AIR_URL, ctl.signal).catch(() => null), // air quality is a bonus; weather alone is fine
    ])
    const value = parseConditions(weather, air)
    if (!value) throw new Error('unexpected response')
    cache = { at: Date.now(), value }
    return value
  } finally {
    clearTimeout(timer)
  }
}

const KEY = 'quietmap.live.v1'

export function loadLivePref(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function saveLivePref(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(KEY, '1')
    else window.localStorage.removeItem(KEY)
  } catch {
    /* not remembered */
  }
}

import { getLang, tr } from '../i18n'

export function formatDistance(m: number): string {
  if (m < 1000) return tr('unit.m', { n: Math.max(0, Math.round(m / 10) * 10) })
  return tr('unit.km', { n: (m / 1000).toFixed(1) })
}

export function formatDuration(min: number): string {
  const m = Math.max(0, Math.round(min))
  if (m < 60) return tr('unit.min', { n: m })
  const h = Math.floor(m / 60)
  const r = m % 60
  return r ? tr('unit.hMin', { h, m: String(r).padStart(2, '0') }) : tr('unit.h', { h })
}

/** Clock time in the current language, always with Western digits (0-9) to match the rest of the app. */
export function formatClock(date: Date): string {
  const locale = getLang() === 'ar' ? 'ar-SA-u-nu-latn' : []
  return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

/** Short date in the current language, Western digits, e.g. "5 Dec" / "5 ديسمبر". */
export function formatDate(ms: number): string {
  const locale = getLang() === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : []
  return new Date(ms).toLocaleDateString(locale, { day: 'numeric', month: 'short' })
}

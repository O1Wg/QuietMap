import { describe, expect, it } from 'vitest'
import { PLACE_BY_ID, PLACES } from '../data/places'
import { setLang } from '../i18n'

describe('demo places', () => {
  it('has unique ids and a lookup that matches', () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length)
    for (const p of PLACES) expect(PLACE_BY_ID[p.id]).toBe(p)
  })

  it('keeps every place inside Al Malaz, Riyadh', () => {
    for (const p of PLACES) {
      expect(p.lat, p.id).toBeGreaterThan(24.65)
      expect(p.lat, p.id).toBeLessThan(24.7)
      expect(p.lng, p.id).toBeGreaterThan(46.71)
      expect(p.lng, p.id).toBeLessThan(46.76)
    }
  })

  it('has a name in both languages', () => {
    for (const lang of ['en', 'ar'] as const) {
      setLang(lang)
      for (const p of PLACES) expect(p.name.trim().length, `${lang} ${p.id}`).toBeGreaterThan(2)
    }
    setLang('en')
  })
})

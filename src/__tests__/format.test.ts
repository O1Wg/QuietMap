import { afterEach, describe, expect, it } from 'vitest'
import { setLang } from '../i18n'
import { formatDistance } from '../utils/format'
import { setUnits } from '../utils/units'

afterEach(() => {
  setUnits('metric')
  setLang('en')
})

describe('formatDistance', () => {
  it('uses metres under a kilometre and kilometres above', () => {
    expect(formatDistance(120)).toBe('120 m')
    expect(formatDistance(3200)).toBe('3.2 km')
  })

  it('switches to feet and miles', () => {
    setUnits('imperial')
    expect(formatDistance(120)).toBe('390 ft')
    expect(formatDistance(3200)).toBe('2.0 mi')
  })

  it('writes Arabic units', () => {
    setLang('ar')
    expect(formatDistance(3200)).toBe('3.2 كم')
    setUnits('imperial')
    expect(formatDistance(3200)).toBe('2.0 ميل')
  })
})

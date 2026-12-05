import { describe, expect, it } from 'vitest'
import { airLevel, parseConditions, tipFor } from '../utils/weather'

const weather = { current: { temperature_2m: 31.4, apparent_temperature: 33, uv_index: 6.2 } }

describe('live conditions', () => {
  it('reads a normal answer', () => {
    expect(parseConditions(weather, { current: { us_aqi: 42 } })).toEqual({ tempC: 31.4, feelsC: 33, uv: 6.2, aqi: 42 })
  })

  it('still works when the air-quality service is missing', () => {
    expect(parseConditions(weather, null)?.aqi).toBeNull()
  })

  it('rejects missing or malformed weather', () => {
    expect(parseConditions(null, null)).toBeNull()
    expect(parseConditions({ current: { temperature_2m: 'hot' } }, null)).toBeNull()
    expect(parseConditions({ current: { temperature_2m: 30, apparent_temperature: 30 } }, null)).toBeNull()
  })

  it('grades the air', () => {
    expect([30, 80, 120, 200].map(airLevel)).toEqual(['good', 'moderate', 'poor', 'unhealthy'])
  })

  it('picks the most pressing tip', () => {
    const base = { tempC: 30, feelsC: 30, uv: 3, aqi: 40 }
    expect(tipFor(base)).toBe('ok')
    expect(tipFor({ ...base, feelsC: 41 })).toBe('hot')
    expect(tipFor({ ...base, uv: 9 })).toBe('uv')
    expect(tipFor({ ...base, feelsC: 41, aqi: 160 })).toBe('air')
    expect(tipFor({ ...base, aqi: null })).toBe('ok')
  })
})

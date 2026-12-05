import { describe, expect, it } from 'vitest'
import { DEFAULT_IMPORTANCE, MOODS, weightsFrom } from '../data/moods'

describe('mood weights', () => {
  it('every mood sums to 1 so scores stay on a 0-100 scale', () => {
    for (const m of MOODS) {
      const total = m.weights.noise + m.weights.crowd + m.weights.efficiency + m.weights.greenery
      expect(total).toBeCloseTo(1, 6)
    }
  })

  it('has the five moods the app offers', () => {
    expect(MOODS.map((m) => m.id).sort()).toEqual(['custom', 'efficient', 'peaceful', 'scenic', 'solitude'])
  })

  it('turns importance sliders into weights that sum to 1', () => {
    const w = weightsFrom({ noise: 8, crowd: 2, efficiency: 0, greenery: 0 })
    expect(w).toEqual({ noise: 0.8, crowd: 0.2, efficiency: 0, greenery: 0 })
    const d = weightsFrom(DEFAULT_IMPORTANCE)
    expect(d.noise + d.crowd + d.efficiency + d.greenery).toBeCloseTo(1, 6)
  })

  it('falls back to an even split when every slider is zero', () => {
    expect(weightsFrom({ noise: 0, crowd: 0, efficiency: 0, greenery: 0 })).toEqual({ noise: 0.25, crowd: 0.25, efficiency: 0.25, greenery: 0.25 })
  })
})

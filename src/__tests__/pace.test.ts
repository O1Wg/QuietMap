import { describe, expect, it } from 'vitest'
import { getWalkSpeed } from '../routing/cost'
import { getPace, PACE_SPEED, PACES, setPace } from '../utils/pace'

describe('walking pace', () => {
  it('starts at the normal pace of 4.5 km/h', () => {
    expect(getPace()).toBe('normal')
    expect(getWalkSpeed()).toBe(75)
  })

  it('goes from slow to brisk in increasing speed', () => {
    const speeds = PACES.map((p) => PACE_SPEED[p])
    expect([...speeds].sort((a, b) => a - b)).toEqual(speeds)
  })

  it('changes the speed the router uses and is remembered', () => {
    setPace('slow')
    expect(getWalkSpeed()).toBe(PACE_SPEED.slow)
    expect(window.localStorage.getItem('quietmap.pace.v1')).toBe('slow')
    setPace('brisk')
    expect(getWalkSpeed()).toBe(PACE_SPEED.brisk)
    setPace('normal')
    expect(getWalkSpeed()).toBe(75)
  })
})

import { beforeEach, describe, expect, it } from 'vitest'
import { clearWalks, loadWalks, saveWalk } from '../utils/history'

describe('walk history storage', () => {
  beforeEach(() => clearWalks())

  it('keeps only the latest 50 walks', () => {
    for (let i = 0; i < 60; i++) saveWalk({ from: 'metro', to: 'zoo', mood: 'peaceful', routeKind: 'fastest', rating: 3, at: i * 10_000_000 })
    const walks = loadWalks()
    expect(walks).toHaveLength(50)
    expect(walks[0].at).toBe(10 * 10_000_000)
    expect(walks[49].at).toBe(59 * 10_000_000)
  })

  it('survives corrupt storage and clears completely', () => {
    window.localStorage.setItem('quietmap.walks.v1', 'oops')
    expect(loadWalks()).toEqual([])
    saveWalk({ from: 'metro', to: 'zoo', mood: 'peaceful', routeKind: 'fastest', rating: 5, at: 1 })
    clearWalks()
    expect(loadWalks()).toEqual([])
  })
})

import { beforeEach, describe, expect, it } from 'vitest'
import { formatImportance, parseImportance } from '../data/moods'
import { setLang, tr } from '../i18n'
import { averageRating, bestKind, clearWalks, loadWalks, saveWalk, type RatedWalk } from '../utils/history'
import { readSharedTrip } from '../utils/share'

const walk = (over: Partial<RatedWalk>): RatedWalk => ({ from: 'metro', to: 'zoo', mood: 'peaceful', routeKind: 'peaceful', rating: 4, at: 1_000_000, ...over })

describe('walk history', () => {
  beforeEach(() => clearWalks())

  it('averages ratings to one decimal and handles an empty list', () => {
    expect(averageRating([])).toBeNull()
    expect(averageRating([walk({ rating: 5 }), walk({ rating: 4 }), walk({ rating: 4 })])).toBe(4.3)
  })

  it('treats the same trip rated again within an hour as one walk', () => {
    saveWalk(walk({ rating: 2, at: 1_000_000 }))
    const next = saveWalk(walk({ rating: 5, at: 1_000_000 + 60_000 }))
    expect(next).toHaveLength(1)
    expect(loadWalks()[0].rating).toBe(5)
  })

  it('names the best-rated route kind only once there are two walks', () => {
    expect(bestKind([walk({})])).toBeNull()
    const best = bestKind([walk({ routeKind: 'fastest', rating: 2 }), walk({ routeKind: 'peaceful', rating: 5 }), walk({ routeKind: 'peaceful', rating: 4 })])
    expect(best).toEqual({ kind: 'peaceful', avg: 4.5 })
  })
})

describe('shared links', () => {
  it('accepts a valid trip and rejects bad ones', () => {
    expect(readSharedTrip('?from=metro&to=zoo&mood=peaceful')).toEqual({ from: 'metro', to: 'zoo', mood: 'peaceful' })
    expect(readSharedTrip('?from=metro&to=metro&mood=peaceful')).toBeNull()
    expect(readSharedTrip('?from=nowhere&to=zoo&mood=peaceful')).toBeNull()
    expect(readSharedTrip('?from=metro&to=zoo&mood=bogus')).toBeNull()
    expect(readSharedTrip('?from=metro&to=zoo&mood=custom')).toBeNull() // custom needs weights
  })

  it('round-trips custom weights', () => {
    const w = { noise: 7, crowd: 0, efficiency: 10, greenery: 3 }
    expect(parseImportance(formatImportance(w))).toEqual(w)
    expect(parseImportance('1,2,3')).toBeNull()
    expect(parseImportance('1,2,x,4')).toBeNull()
    expect(parseImportance('1,2,3,99')?.greenery).toBe(10) // out of range is clamped, not trusted
  })
})

describe('translations', () => {
  it('uses correct Arabic number agreement for minutes', () => {
    setLang('ar')
    const m = (n: number) => tr('routes.acceptMin', { n })
    expect(m(1)).toContain('دقيقة واحدة')
    expect(m(2)).toContain('دقيقتان')
    expect(m(5)).toContain('5 دقائق')
    expect(m(15)).toContain('15 دقيقة')
    setLang('en')
    expect(tr('routes.acceptMin', { n: 5 })).toContain('5 min')
  })
})

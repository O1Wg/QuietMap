import { beforeEach, describe, expect, it } from 'vitest'
import { readSharedTrip, tripUrl } from '../utils/share'

// A tiny window stand-in, so these run in the default (node) environment.
function setLocation(href: string) {
  ;(globalThis as { window?: unknown }).window = { location: { href, search: new URL(href).search } }
}

describe('share links', () => {
  beforeEach(() => setLocation('https://quietmap.test/'))

  it('writes a link that reads back to the same trip', () => {
    const url = tripUrl({ from: 'zoo', to: 'kap', mood: 'peaceful' })
    expect(readSharedTrip(new URL(url).search)).toEqual({ from: 'zoo', to: 'kap', mood: 'peaceful' })
  })

  it('keeps unrelated parameters such as ?tiles=off', () => {
    setLocation('https://quietmap.test/?tiles=off&from=x')
    const url = new URL(tripUrl({ from: 'zoo', to: 'kap', mood: 'peaceful' }))
    expect(url.searchParams.get('tiles')).toBe('off')
    expect(url.searchParams.get('from')).toBe('zoo')
  })

  it('removes the trip when given null', () => {
    setLocation('https://quietmap.test/?from=zoo&to=kap&mood=peaceful&tiles=off')
    const url = new URL(tripUrl(null))
    expect(url.search).toBe('?tiles=off')
  })

  it('rejects unknown places, unknown moods and a trip to the same place', () => {
    expect(readSharedTrip('?from=nowhere&to=kap&mood=peaceful')).toBeNull()
    expect(readSharedTrip('?from=zoo&to=kap&mood=grumpy')).toBeNull()
    expect(readSharedTrip('?from=zoo&to=zoo&mood=peaceful')).toBeNull()
    expect(readSharedTrip('')).toBeNull()
  })

  it('needs valid weights for a custom mood', () => {
    expect(readSharedTrip('?from=zoo&to=kap&mood=custom')).toBeNull()
  })
})

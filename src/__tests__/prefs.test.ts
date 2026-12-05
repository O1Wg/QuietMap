import { beforeEach, describe, expect, it } from 'vitest'
import { loadLastMood, saveLastMood } from '../utils/lastMood'
import { loadVoicePref, saveVoicePref } from '../utils/voice'

describe('remembered mood', () => {
  beforeEach(() => window.localStorage.clear())

  it('returns nothing until a mood is saved, then returns it', () => {
    expect(loadLastMood()).toBeNull()
    saveLastMood('scenic')
    expect(loadLastMood()).toBe('scenic')
  })

  it('ignores a value that is no longer a mood', () => {
    window.localStorage.setItem('quietmap.mood.v1', 'grumpy')
    expect(loadLastMood()).toBeNull()
  })
})

describe('voice preference', () => {
  beforeEach(() => window.localStorage.clear())

  it('is off by default and remembers on and off', () => {
    expect(loadVoicePref()).toBe(false)
    saveVoicePref(true)
    expect(loadVoicePref()).toBe(true)
    saveVoicePref(false)
    expect(loadVoicePref()).toBe(false)
  })
})

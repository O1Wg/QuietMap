import { describe, expect, it } from 'vitest'
import { getTheme, setTheme } from '../utils/theme'
import { isCalm, setCalm } from '../utils/calm'

describe('theme', () => {
  it('switches the page between light and dark and remembers it', () => {
    setTheme('dark')
    expect(getTheme()).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(window.localStorage.getItem('quietmap.theme.v1')).toBe('dark')
    setTheme('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })
})

describe('calm motion', () => {
  it('marks the page and remembers the choice', () => {
    setCalm(true)
    expect(isCalm()).toBe(true)
    expect(document.documentElement.getAttribute('data-calm')).toBe('on')
    setCalm(false)
    expect(document.documentElement.getAttribute('data-calm')).toBe('off')
    expect(window.localStorage.getItem('quietmap.calm.v1')).toBe('off')
  })
})

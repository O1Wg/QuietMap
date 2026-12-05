import { afterEach, describe, expect, it } from 'vitest'
import { setLang } from '../i18n'
import { formatClock, formatDate, formatDuration } from '../utils/format'

afterEach(() => setLang('en'))

describe('formatDuration', () => {
  it('shows minutes under an hour, rounded, never below zero', () => {
    expect(formatDuration(0)).toBe('0 min')
    expect(formatDuration(41.6)).toBe('42 min')
    expect(formatDuration(-5)).toBe('0 min')
  })

  it('shows hours and padded minutes from an hour up', () => {
    expect(formatDuration(60)).toBe('1 h')
    expect(formatDuration(65)).toBe('1 h 05 min')
    expect(formatDuration(125)).toBe('2 h 05 min')
  })

  it('uses Arabic minute agreement', () => {
    setLang('ar')
    expect(formatDuration(2)).toBe('دقيقتان')
    expect(formatDuration(30)).toBe('30 دقيقة')
  })
})

describe('clock and date in Arabic', () => {
  it('keeps Western digits so numbers match the rest of the app', () => {
    setLang('ar')
    expect(formatClock(new Date(2026, 11, 5, 15, 42))).toMatch(/^[\d\s:\u200f\u200e]+\S*/)
    expect(/[\u0660-\u0669]/.test(formatClock(new Date(2026, 11, 5, 15, 42)))).toBe(false)
    expect(/[\u0660-\u0669]/.test(formatDate(new Date(2026, 11, 5).getTime()))).toBe(false)
  })
})

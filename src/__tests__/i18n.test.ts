import { describe, expect, it } from 'vitest'
import { ar, en } from '../i18n/messages'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)(?:\|\w+)?\}/g)].map((m) => m[1]).sort()
const keys = Object.keys(en) as (keyof typeof en)[]

describe('translations', () => {
  it('has the same keys in English and Arabic', () => {
    expect(Object.keys(ar).sort()).toEqual([...keys].sort())
  })

  it('has no empty messages', () => {
    for (const k of keys) {
      expect(en[k].trim(), `en ${k}`).not.toBe('')
      expect(ar[k].trim(), `ar ${k}`).not.toBe('')
    }
  })

  it('uses the same {placeholders} in both languages, so no value is dropped', () => {
    // Arabic leaves out the turn count on purpose: a bare number would need plural agreement ("24 turns").
    const mayOmit = new Set(['dir.title'])
    for (const k of keys) if (!mayOmit.has(k)) expect(placeholders(ar[k]), `placeholders of ${k}`).toEqual(placeholders(en[k]))
  })

  it('writes Arabic messages in Arabic, apart from brand names, units and symbols', () => {
    const allowedEnglish = new Set(['doc.title', 'voice.say'])
    const arabic = /[\u0600-\u06FF]/
    for (const k of keys) {
      const plain = en[k].replace(/\{[^}]*\}/g, '')
      if (allowedEnglish.has(k) || ar[k].includes('|min}') || !/[A-Za-z]{3,}/.test(plain)) continue // '|min}' renders Arabic minutes
      expect(arabic.test(ar[k]), `ar ${k} should contain Arabic: ${ar[k]}`).toBe(true)
    }
  })
})

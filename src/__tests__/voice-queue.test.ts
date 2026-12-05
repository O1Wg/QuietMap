import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { speakWhenFree, stopSpeaking } from '../utils/voice'

// A minimal speech engine: one line is "spoken" until finish() is called.
function install() {
  const said: string[] = []
  const synth = {
    speaking: false,
    cancel: vi.fn(() => {
      synth.speaking = false
    }),
    speak: vi.fn((u: { text: string }) => {
      said.push(u.text)
      synth.speaking = true
    }),
  }
  ;(globalThis as Record<string, unknown>).window = {
    speechSynthesis: synth,
    setInterval: globalThis.setInterval.bind(globalThis),
    clearInterval: globalThis.clearInterval.bind(globalThis),
  }
  ;(globalThis as Record<string, unknown>).SpeechSynthesisUtterance = class {
    text: string
    lang = ''
    rate = 1
    constructor(t: string) {
      this.text = t
    }
  }
  return { said, synth }
}

describe('speakWhenFree', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    stopSpeaking()
    vi.useRealTimers()
  })

  it('speaks at once when nothing is being said', () => {
    const { said } = install()
    speakWhenFree('turn left')
    expect(said).toEqual(['turn left'])
  })

  it('does not cut off a line in progress, and keeps only the newest waiting line', () => {
    const { said, synth } = install()
    speakWhenFree('first')
    speakWhenFree('second')
    speakWhenFree('third')
    vi.advanceTimersByTime(1000)
    expect(said).toEqual(['first']) // still being spoken: nothing was cancelled
    synth.speaking = false // the first line ends
    vi.advanceTimersByTime(400)
    expect(said).toEqual(['first', 'third'])
  })
})

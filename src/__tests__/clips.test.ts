import { afterEach, describe, expect, it, vi } from 'vitest'
import { speakClip, stopSpeaking } from '../utils/voice'

class FakeAudio {
  static last: FakeAudio | null = null
  listeners: Record<string, () => void> = {}
  paused = false
  constructor(public src: string) {
    FakeAudio.last = this
  }
  addEventListener(name: string, fn: () => void) {
    this.listeners[name] = fn
  }
  pause() {
    this.paused = true
  }
  play() {
    return this.rejectWith ? Promise.reject(new Error('blocked')) : Promise.resolve()
  }
  rejectWith = false
}

const spoken: string[] = []
vi.stubGlobal('Audio', FakeAudio)
vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} lang = ''; rate = 1 })
Object.defineProperty(window, 'speechSynthesis', { value: { cancel: () => {}, speak: (u: { text: string }) => spoken.push(u.text) }, configurable: true })

afterEach(() => {
  stopSpeaking()
  spoken.length = 0
})

describe('recorded clips', () => {
  it('asks for the clip in the app language', () => {
    speakClip('arrived-zoo', 'fallback')
    expect(FakeAudio.last!.src).toMatch(/voice\/en\/arrived-zoo\.mp3$/)
  })

  it('falls back to the browser voice when the file fails to load', () => {
    speakClip('arrived-zoo', 'You have arrived')
    FakeAudio.last!.listeners.error()
    expect(spoken).toEqual(['You have arrived'])
  })

  it('does not speak the fallback after being stopped', () => {
    speakClip('arrived-zoo', 'You have arrived')
    const audio = FakeAudio.last!
    stopSpeaking()
    audio.listeners.error()
    expect(audio.paused).toBe(true)
    expect(spoken).toEqual([])
  })
})

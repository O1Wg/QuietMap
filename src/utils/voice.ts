import { getLang } from '../i18n'

const STORAGE_KEY = 'quietmap.voice.v1'

/** Spoken guidance uses the browser's own speech engine: nothing is downloaded or sent anywhere. */
export const voiceSupported = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'

/** Off until the user turns it on: a calm app should not start talking unasked. */
export function loadVoicePref(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on'
  } catch {
    return false
  }
}

export function saveVoicePref(on: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    /* not remembered; still works for this visit */
  }
}

export function stopSpeaking(): void {
  if (voiceSupported()) window.speechSynthesis.cancel()
}

/** Says `text` in the app's language, replacing anything still being spoken so instructions never queue up late. */
export function speak(text: string): void {
  if (!voiceSupported() || !text) return
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = getLang() === 'ar' ? 'ar-SA' : 'en-US'
  utterance.rate = 0.95
  synth.speak(utterance)
}

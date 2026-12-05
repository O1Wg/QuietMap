const KEY = 'quietmap.haptics.v1'

/** Phones can buzz; most computers can't. */
export const hapticsSupported = (): boolean => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'

/** Off until the user turns it on: a calm app should not buzz unasked. */
export function loadHapticsPref(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
}

export function saveHapticsPref(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* not remembered; still works for this visit */
  }
}

/** One short pulse for a turn coming up. */
export const buzzTurn = (): void => {
  if (hapticsSupported()) navigator.vibrate(90)
}

/** Three soft pulses for arriving. */
export const buzzArrive = (): void => {
  if (hapticsSupported()) navigator.vibrate([70, 80, 70, 80, 70])
}

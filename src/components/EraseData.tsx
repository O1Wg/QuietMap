import { tr } from '../i18n'

/** Removes everything QuietMap keeps on this device (ratings, saved trips, preferences) and reloads. */
export function EraseData() {
  const erase = () => {
    if (!window.confirm(tr('privacy.confirm'))) return
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith('quietmap.'))
        .forEach((k) => window.localStorage.removeItem(k))
    } catch {
      /* storage blocked: nothing was kept */
    }
    window.location.reload()
  }
  return (
    <button type="button" onClick={erase} className="self-start text-xs font-semibold text-muted underline-offset-2 hover:underline">
      {tr('privacy.erase')}
    </button>
  )
}

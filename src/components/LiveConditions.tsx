import { CloudSun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { tr } from '../i18n'
import { airLevel, fetchConditions, loadLivePref, saveLivePref, tipFor, type Conditions } from '../utils/weather'

/** Opt-in live weather and air quality. Off by default: nothing is requested until you turn it on. */
export function LiveConditions() {
  const [on, setOn] = useState(loadLivePref())
  const [data, setData] = useState<Conditions | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')

  useEffect(() => {
    if (!on) return
    let alive = true
    setState('loading')
    fetchConditions()
      .then((c) => {
        if (!alive) return
        setData(c)
        setState('idle')
      })
      .catch(() => alive && setState('error'))
    return () => {
      alive = false
    }
  }, [on])

  const toggle = () => {
    const next = !on
    setOn(next)
    saveLivePref(next)
    if (!next) {
      setData(null)
      setState('idle')
    }
  }

  return (
    <section aria-label={tr('live.title')} className="rounded-2xl bg-paper px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
          <CloudSun className="size-4" aria-hidden="true" />
          {tr('live.title')}
        </span>
        <button
          type="button"
          aria-pressed={on}
          onClick={toggle}
          className={`h-8 rounded-full border border-line px-3 text-xs font-semibold transition ${on ? 'bg-forest text-ivory' : 'text-forest hover:bg-mist'}`}
        >
          {on ? tr('live.on') : tr('live.off')}
        </button>
      </div>
      {!on && <p className="m-0 mt-2 text-[11px] text-muted">{tr('live.privacy')}</p>}
      {on && state === 'loading' && !data && <p className="m-0 mt-2 text-[13px] text-muted">{tr('live.loading')}</p>}
      {on && state === 'error' && <p className="m-0 mt-2 text-[13px] text-muted">{tr('live.error')}</p>}
      {on && data && (
        <div className="mt-2 text-[13px]" aria-live="polite">
          <p className="m-0 font-semibold">
            {tr('live.temp', { t: Math.round(data.tempC), f: Math.round(data.feelsC) })} · {tr('live.uv', { n: Math.round(data.uv) })}
            {data.aqi != null && <> · {tr('live.air', { level: tr(`live.level.${airLevel(data.aqi)}`) })}</>}
          </p>
          <p className="m-0 mt-1 text-muted">{tr(`live.tip.${tipFor(data)}`)}</p>
        </div>
      )}
    </section>
  )
}

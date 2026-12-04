import { useState } from 'react'
import { tr } from '../i18n'
import { getPace, PACES, setPace, type Pace } from '../utils/pace'

/** Slow / normal / brisk walking pace: every time estimate in the app follows it. */
export function PaceToggle({ onChange }: { onChange?: () => void }) {
  const [pace, setLocal] = useState<Pace>(getPace())
  return (
    <div role="radiogroup" aria-label={tr('pace.label')} className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted">{tr('pace.label')}</span>
      <div className="inline-flex rounded-full border border-line bg-paper p-0.5">
        {PACES.map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={pace === p}
            onClick={() => {
              setPace(p)
              setLocal(p)
              onChange?.()
            }}
            className={`h-8 rounded-full px-3 text-xs font-semibold transition ${pace === p ? 'bg-forest text-ivory' : 'text-forest hover:bg-mist'}`}
          >
            {tr(`pace.${p}`)}
          </button>
        ))}
      </div>
    </div>
  )
}

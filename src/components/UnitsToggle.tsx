import { useState } from 'react'
import { tr } from '../i18n'
import { getUnits, setUnits, type Units } from '../utils/units'

const OPTIONS: Units[] = ['metric', 'imperial']

/** Kilometres or miles for every distance in the app. */
export function UnitsToggle({ onChange }: { onChange?: () => void }) {
  const [units, setLocal] = useState<Units>(getUnits())
  return (
    <div role="radiogroup" aria-label={tr('units.label')} className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted">{tr('units.label')}</span>
      <div className="inline-flex rounded-full border border-line bg-paper p-0.5">
        {OPTIONS.map((u) => (
          <button
            key={u}
            type="button"
            role="radio"
            aria-checked={units === u}
            onClick={() => {
              setUnits(u)
              setLocal(u)
              onChange?.()
            }}
            className={`h-8 rounded-full px-3 text-xs font-semibold transition ${units === u ? 'bg-forest text-ivory' : 'text-forest hover:bg-mist'}`}
          >
            {tr(`units.${u}`)}
          </button>
        ))}
      </div>
    </div>
  )
}

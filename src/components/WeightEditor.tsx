import { tr } from '../i18n'
import { IMPORTANCE_MAX, weightsFrom, type Importance } from '../data/moods'

const ROWS = [
  ['noise', 'bg-forest'],
  ['crowd', 'bg-sage'],
  ['efficiency', 'bg-quiet'],
  ['greenery', 'bg-sand'],
] as const

interface WeightEditorProps {
  value: Importance
  onChange: (next: Importance) => void
}

/** Four 0-10 sliders. The shares shown beside them are the same numbers scaled to add up to 100%. */
export function WeightEditor({ value, onChange }: WeightEditorProps) {
  const shares = weightsFrom(value)
  const allZero = ROWS.every(([key]) => value[key] === 0)

  return (
    <fieldset className="m-0 mt-5 rounded-2xl bg-mist/70 p-4 animate-fade border-0">
      <legend className="sr-only">{tr('editor.legend')}</legend>
      <p className="m-0 mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{tr('editor.heading')}</p>

      <div className="flex h-2 overflow-hidden rounded-full bg-paper" aria-hidden="true">
        {ROWS.map(([key, color]) => (
          <span key={key} style={{ width: `${shares[key] * 100}%` }} className={`${color} transition-[width] duration-200`} />
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {ROWS.map(([key, color]) => (
          <div key={key}>
            <div className="flex items-center justify-between text-[13px] text-forest">
              <label htmlFor={`w-${key}`} className="flex items-center gap-2 font-semibold">
                <span className={`size-2 rounded-full ${color}`} aria-hidden="true" />
                {tr(`editor.${key}`)}
              </label>
              <span className="tabular-nums text-muted" aria-hidden="true">
                {Math.round(shares[key] * 100)}%
              </span>
            </div>
            <input
              id={`w-${key}`}
              type="range"
              min={0}
              max={IMPORTANCE_MAX}
              step={1}
              value={value[key]}
              onChange={(e) => onChange({ ...value, [key]: Number(e.target.value) })}
              aria-valuetext={tr('editor.valueText', { value: value[key], max: IMPORTANCE_MAX, pct: Math.round(shares[key] * 100) })}
              className="h-6 w-full accent-[#2e5e43]"
            />
          </div>
        ))}
      </div>

      <p className="m-0 mt-2 text-xs text-muted" aria-live="polite">
        {allZero ? tr('editor.allZero') : tr('editor.note')}
      </p>
    </fieldset>
  )
}

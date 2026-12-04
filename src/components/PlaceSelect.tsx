import { ArrowUpDown, ChevronDown, Flag, Navigation2 } from 'lucide-react'
import { PLACES } from '../data/places'
import { tr } from '../i18n'

interface PlaceSelectProps {
  originId: string | null
  destinationId: string | null
  active: 'origin' | 'destination'
  onActive: (f: 'origin' | 'destination') => void
  onOrigin: (id: string) => void
  onDestination: (id: string) => void
  onSwap: () => void
}

interface FieldProps {
  id: string
  label: string
  value: string | null
  placeholder: string
  active: boolean
  disabledId: string | null
  onFocus: () => void
  onChange: (id: string) => void
}

function Field({ id, label, value, placeholder, active, disabledId, onFocus, onChange }: FieldProps) {
  return (
    <div
      className={`relative rounded-2xl border bg-paper px-4 pb-1.5 pt-2 transition ${
        active ? 'border-forest ring-2 ring-forest/15' : 'border-line'
      }`}
    >
      <label htmlFor={id} className="block text-[11px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ''}
        onFocus={onFocus}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full cursor-pointer appearance-none truncate bg-transparent pe-7 text-[15px] font-semibold text-forest outline-none"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {PLACES.map((p) => (
          <option key={p.id} value={p.id} disabled={p.id === disabledId}>
            {p.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
    </div>
  )
}

/** Origin and destination pickers (native selects: accessible and touch friendly). */
export function PlaceSelect({
  originId,
  destinationId,
  active,
  onActive,
  onOrigin,
  onDestination,
  onSwap,
}: PlaceSelectProps) {
  return (
    <div className="flex items-stretch gap-2">
      <div className="flex flex-col items-center pb-5 pt-[22px]" aria-hidden="true">
        <span className="grid size-6 place-items-center rounded-full bg-forest text-ivory">
          <Navigation2 className="size-3" />
        </span>
        <span className="my-1 w-px flex-1 border-s-2 border-dotted border-forest/35" />
        <span className="grid size-6 place-items-center rounded-full bg-sand text-forest">
          <Flag className="size-3" />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Field
          id="qm-origin"
          label={tr('place.from')}
          value={originId}
          placeholder={tr('place.chooseStart')}
          active={active === 'origin'}
          disabledId={destinationId}
          onFocus={() => onActive('origin')}
          onChange={onOrigin}
        />
        <Field
          id="qm-destination"
          label={tr('place.to')}
          value={destinationId}
          placeholder={tr('place.chooseDest')}
          active={active === 'destination'}
          disabledId={originId}
          onFocus={() => onActive('destination')}
          onChange={onDestination}
        />
      </div>
      <button
        type="button"
        aria-label={tr('place.swap')}
        title={tr('place.swap')}
        disabled={!originId || !destinationId}
        onClick={onSwap}
        className="grid size-11 shrink-0 self-center place-items-center rounded-full border border-line bg-paper text-forest transition hover:bg-mist active:scale-95 disabled:opacity-40"
      >
        <ArrowUpDown className="size-[18px]" aria-hidden="true" />
      </button>
    </div>
  )
}

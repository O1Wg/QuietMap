import { Bookmark, X } from 'lucide-react'
import { useState } from 'react'
import { MOOD_BY_ID } from '../data/moods'
import { PLACE_BY_ID } from '../data/places'
import { tr } from '../i18n'
import { loadTrips, toggleTrip, type SavedTrip } from '../utils/saved'

/** One-tap shortcuts to trips you saved from the route screen. */
export function SavedTrips({ onOpen }: { onOpen: (trip: SavedTrip) => void }) {
  const [trips, setTrips] = useState<SavedTrip[]>(() => loadTrips().filter((t) => PLACE_BY_ID[t.from] && PLACE_BY_ID[t.to] && MOOD_BY_ID[t.mood]))
  if (!trips.length) return null
  return (
    <section aria-label={tr('saved.title')}>
      <h2 className="m-0 mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
        <Bookmark className="size-3.5" aria-hidden="true" />
        {tr('saved.title')}
      </h2>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {trips.map((t) => {
          const label = `${PLACE_BY_ID[t.from].name} ${tr('routes.to')} ${PLACE_BY_ID[t.to].name}`
          return (
            <li key={`${t.from}-${t.to}-${t.mood}`} className="inline-flex items-center rounded-full border border-line bg-paper">
              <button type="button" onClick={() => onOpen(t)} className="ps-3 pe-1 py-2 text-start text-xs font-semibold text-forest">
                {label} · <span className="font-normal text-muted">{MOOD_BY_ID[t.mood].title}</span>
              </button>
              <button
                type="button"
                aria-label={tr('saved.remove', { trip: label })}
                onClick={() => setTrips(toggleTrip(t).filter((x) => PLACE_BY_ID[x.from] && PLACE_BY_ID[x.to]))}
                className="grid size-8 place-items-center text-muted hover:text-forest"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

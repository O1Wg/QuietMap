import { Leaf, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { PLACE_BY_ID } from '../data/places'
import { tr } from '../i18n'
import type { RouteKind } from '../types'
import { ROUTE_STYLE } from '../utils/display'
import { formatDate } from '../utils/format'
import { bestKind, clearWalks, loadWalks, type RatedWalk } from '../utils/history'
import type { SavedTrip } from '../utils/saved'

/** Your recent rated walks and what they say about you. Everything here comes from this device only. */
export function WalkHistory({ onOpen }: { onOpen: (trip: SavedTrip) => void }) {
  const [walks, setWalks] = useState<RatedWalk[]>(() => loadWalks().filter((w) => PLACE_BY_ID[w.from] && PLACE_BY_ID[w.to]))
  if (!walks.length) return null

  const recent = [...walks].reverse().slice(0, 3)
  const best = bestKind(walks)
  const styleOf = (kind: string) => ROUTE_STYLE[kind as RouteKind]

  return (
    <section aria-label={tr('history.title')} className="rounded-2xl bg-paper px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <h2 className="m-0 text-xs font-semibold uppercase tracking-wider text-muted">{tr('history.title')}</h2>
      <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
        {recent.map((w) => (
          <li key={w.at} className="flex items-center justify-between gap-3 text-[13px]">
            <span className="min-w-0">
              <span className="font-semibold">
                {PLACE_BY_ID[w.from].name} {tr('routes.to')} {PLACE_BY_ID[w.to].name}
              </span>
              <span className="block text-[11px] text-muted">
                {styleOf(w.routeKind)?.label ?? w.routeKind} · {formatDate(w.at)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onOpen({ from: w.from, to: w.to, mood: w.mood })}
              aria-label={tr('history.again', { trip: `${PLACE_BY_ID[w.from].name} ${tr('routes.to')} ${PLACE_BY_ID[w.to].name}` })}
              title={tr('history.again', { trip: `${PLACE_BY_ID[w.from].name} ${tr('routes.to')} ${PLACE_BY_ID[w.to].name}` })}
              className="grid size-9 shrink-0 place-items-center rounded-full text-forest transition hover:bg-mist"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </button>
            <span className="flex shrink-0 items-center gap-1 font-serif font-semibold text-forest" aria-label={tr('history.rated', { n: w.rating })}>
              <Leaf className="size-4 fill-sage" aria-hidden="true" />
              {w.rating}
            </span>
          </li>
        ))}
      </ul>
      {best && styleOf(best.kind) && (
        <p className="m-0 mt-2 text-xs text-muted">{tr('history.insight', { kind: styleOf(best.kind).label, avg: best.avg })}</p>
      )}
      <button
        type="button"
        onClick={() => {
          clearWalks()
          setWalks([])
        }}
        className="mt-2 text-xs font-semibold text-muted underline-offset-2 hover:underline"
      >
        {tr('history.clear')}
      </button>
    </section>
  )
}

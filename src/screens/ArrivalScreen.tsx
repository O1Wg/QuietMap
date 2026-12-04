import { Leaf, Map as MapIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { DemoNote } from '../components/DemoNote'
import { ArrivalIllustration } from '../components/Illustrations'
import { ScreenFrame } from '../components/ScreenFrame'
import { MOOD_BY_ID } from '../data/moods'
import { PLACE_BY_ID } from '../data/places'
import { tr } from '../i18n'
import type { JourneySummary, Mood } from '../types'
import { formatDistance, formatDuration } from '../utils/format'
import { averageRating, loadWalks, saveWalk, type RatedWalk } from '../utils/history'

interface ArrivalScreenProps {
  mood: Mood
  originId: string
  destinationId: string
  routeKind: string
  summary: JourneySummary
  onReturn: () => void
}

const RATING_KEYS = ['arrival.r1', 'arrival.r2', 'arrival.r3', 'arrival.r4', 'arrival.r5'] as const

export function ArrivalScreen({ mood, originId, destinationId, routeKind, summary, onReturn }: ArrivalScreenProps) {
  const [rating, setRating] = useState(0)
  const [walks, setWalks] = useState<RatedWalk[]>(() => loadWalks())
  const destination = PLACE_BY_ID[destinationId]
  const average = averageRating(walks)

  const rate = (value: number) => {
    setRating(value)
    setWalks(saveWalk({ from: originId, to: destinationId, mood, routeKind, rating: value, at: Date.now() }))
  }

  return (
    <ScreenFrame>
      <div className="flex flex-1 flex-col items-center text-center animate-fade">
        <div className="flex flex-1 flex-col items-center justify-center gap-5 py-4">
          <ArrivalIllustration className="w-44 animate-rise" />
          <div className="flex flex-col gap-2 animate-rise">
            <p className="m-0 text-xs font-semibold uppercase tracking-wider text-muted">{tr('arrival.at', { place: destination.name })}</p>
            <h1 className="m-0 font-serif text-[2rem] font-semibold leading-tight">
              {tr('arrival.title1')}
              <br />
              {tr('arrival.title2')}
            </h1>
          </div>

          <dl className="m-0 grid w-full grid-cols-3 gap-2">
            {[
              [tr('arrival.duration'), formatDuration(summary.durationMin), ''],
              [tr('arrival.distance'), formatDistance(summary.distanceM), ''],
              [tr('arrival.match'), `${summary.score}/100`, MOOD_BY_ID[mood].title],
            ].map(([label, value, sub]) => (
              <div key={label} className="rounded-2xl bg-paper px-2 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <dt className="text-[11px] font-semibold uppercase leading-tight tracking-wider text-muted">{label}</dt>
                <dd className="m-0 mt-1 font-serif text-xl font-semibold">{value}</dd>
                {sub && <dd className="m-0 text-[11px] text-muted">{sub}</dd>}
              </div>
            ))}
          </dl>

          <fieldset className="m-0 w-full border-0 p-0">
            <legend className="mx-auto mb-2 text-sm font-semibold">{tr('arrival.ask')}</legend>
            <div role="radiogroup" aria-label={tr('arrival.group')} className="flex justify-center gap-1">
              {RATING_KEYS.map((key, i) => {
                const label = tr(key)
                const value = i + 1
                const on = value <= rating
                return (
                  <button
                    key={label}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={tr('arrival.radio', { value, label })}
                    onClick={() => rate(value)}
                    className="grid size-12 place-items-center rounded-full transition active:scale-90 hover:bg-mist"
                  >
                    <Leaf
                      className={`size-7 transition ${on ? 'fill-sage text-forest' : 'text-forest/55'}`}
                      aria-hidden="true"
                    />
                  </button>
                )
              })}
            </div>
            <p className="m-0 mt-1 min-h-5 text-sm text-muted" aria-live="polite">
              {rating ? tr('arrival.thanks', { label: tr(RATING_KEYS[rating - 1]) }) : tr('arrival.tap')}
            </p>
            {average !== null && (
              <p className="m-0 mt-1 text-xs text-muted">
                {walks.length === 1 ? tr('arrival.history.one', { avg: average }) : tr('arrival.history.many', { n: walks.length, avg: average })}
              </p>
            )}
          </fieldset>
        </div>

        <div className="flex w-full flex-col gap-4 pt-4">
          <Button onClick={onReturn} icon={<MapIcon className="size-5" aria-hidden="true" />}>
            {tr('arrival.return')}
          </Button>
          <DemoNote className="text-start">
            {tr('arrival.demo')}
          </DemoNote>
        </div>
      </div>
    </ScreenFrame>
  )
}

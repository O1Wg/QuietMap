import { ArrowRight, ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { MoodCard } from '../components/MoodCard'
import { ScreenFrame } from '../components/ScreenFrame'
import { StepDots } from '../components/StepDots'
import { WeightEditor } from '../components/WeightEditor'
import { getCustomImportance, MOODS, setCustomImportance, type Importance } from '../data/moods'
import type { Mood } from '../types'

interface MoodScreenProps {
  mood: Mood | null
  onSelect: (m: Mood) => void
  onNext: () => void
  onBack: () => void
}

const WEIGHT_LABELS = [
  ['noise', 'Noise'],
  ['crowd', 'Crowds'],
  ['efficiency', 'Time'],
  ['greenery', 'Greenery'],
] as const

export function MoodScreen({ mood, onSelect, onNext, onBack }: MoodScreenProps) {
  const selected = MOODS.find((m) => m.id === mood)
  const [importance, setImportance] = useState<Importance>(() => getCustomImportance())
  return (
    <ScreenFrame>
      <div className="flex flex-1 flex-col animate-fade">
        <StepDots current={2} />

        <div className="mt-8 flex flex-col gap-2">
          <h1 className="m-0 font-serif text-[1.8rem] font-semibold leading-tight">
            How would you like your journey to feel?
          </h1>
          <p className="m-0 text-[15px] text-muted">Pick one. You can change it any time on the map.</p>
        </div>

        <div role="radiogroup" aria-label="Journey mood" className="mt-6 grid grid-cols-2 gap-3">
          {MOODS.map((m) => (
            <div key={m.id} className={m.id === 'custom' ? 'col-span-2 [&>button]:min-h-0 [&>button]:w-full' : ''}>
              <MoodCard mood={m} selected={m.id === mood} onSelect={() => onSelect(m.id)} />
            </div>
          ))}
        </div>

        {mood === 'custom' && (
          <WeightEditor
            value={importance}
            onChange={(next) => {
              setCustomImportance(next)
              setImportance(next)
            }}
          />
        )}

        <div className="mt-5 min-h-[76px]" aria-live="polite">
          {mood === 'custom' ? null : selected ? (
            <div className="rounded-2xl bg-mist/70 p-4 animate-fade">
              <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                What {selected.title} weighs
              </p>
              <div className="flex h-2 overflow-hidden rounded-full bg-paper" aria-hidden="true">
                {WEIGHT_LABELS.map(([key], i) => (
                  <span
                    key={key}
                    style={{ width: `${selected.weights[key] * 100}%` }}
                    className={['bg-forest', 'bg-sage', 'bg-quiet', 'bg-sand'][i]}
                  />
                ))}
              </div>
              <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-forest">
                {WEIGHT_LABELS.map(([key, label], i) => (
                  <li key={key} className="flex items-center gap-1.5">
                    <span className={`size-2 rounded-full ${['bg-forest', 'bg-sage', 'bg-quiet', 'bg-sand'][i]}`} />
                    {label} {Math.round(selected.weights[key] * 100)}%
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="m-0 px-1 text-sm text-muted">Choose a mood to see how it shapes your route recommendations.</p>
          )}
        </div>

        <div className="mt-auto flex gap-3 pt-6">
          <Button
            variant="secondary"
            full={false}
            className="px-5"
            onClick={onBack}
            icon={<ChevronLeft className="size-5" aria-hidden="true" />}
          >
            Back
          </Button>
          <Button disabled={!mood} onClick={onNext} iconRight={<ArrowRight className="size-5" aria-hidden="true" />}>
            Continue
          </Button>
        </div>
      </div>
    </ScreenFrame>
  )
}

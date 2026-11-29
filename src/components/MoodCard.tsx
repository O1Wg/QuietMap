import { Check } from 'lucide-react'
import type { MoodDefinition } from '../types'
import { MOOD_ICON } from '../utils/display'

interface MoodCardProps {
  mood: MoodDefinition
  selected: boolean
  onSelect: () => void
}

export function MoodCard({ mood, selected, onSelect }: MoodCardProps) {
  const Icon = MOOD_ICON[mood.id]
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`group relative flex min-h-[164px] flex-col items-start gap-4 rounded-[20px] border p-4 text-left transition duration-200 active:scale-[0.98] ${
        selected
          ? 'on-dark border-forest bg-forest text-ivory shadow-soft'
          : 'border-line bg-paper text-forest hover:border-sage hover:bg-mist/60'
      }`}
    >
      <span
        className={`grid size-11 place-items-center rounded-full transition ${
          selected ? 'bg-ivory/15 text-ivory' : 'bg-mist text-forest group-hover:bg-sage/30'
        }`}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="block">
        <span className="block font-serif text-xl font-semibold leading-tight">{mood.title}</span>
        <span className={`mt-1 block text-sm leading-snug ${selected ? 'text-ivory/85' : 'text-muted'}`}>
          {mood.description}
        </span>
      </span>
      {selected && (
        <span className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-ivory text-forest">
          <Check className="size-4" strokeWidth={3} aria-hidden="true" />
        </span>
      )}
    </button>
  )
}

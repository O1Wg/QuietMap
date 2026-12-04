import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { MOODS, MOOD_BY_ID } from '../data/moods'
import { tr } from '../i18n'
import type { Mood } from '../types'
import { MOOD_ICON } from '../utils/display'

/** Compact mood chip on the map; opens a small list so the mood can be changed in place. */
export function MoodSwitcher({ mood, onChange }: { mood: Mood; onChange: (m: Mood) => void }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const Icon = MOOD_ICON[mood]

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="pointer-events-auto relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center gap-2 rounded-full bg-forest ps-3 pe-3.5 text-sm font-semibold text-ivory shadow-soft transition hover:bg-forest-soft active:scale-[0.98] on-dark"
      >
        <Icon className="size-[18px]" aria-hidden="true" />
        <span>
          <span className="font-normal text-ivory/75">{tr('mood.label')}</span>
          {MOOD_BY_ID[mood].title}
        </span>
        <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={listId}
          role="radiogroup"
          aria-label={tr('mood.change')}
          className="absolute start-0 top-[52px] z-[470] w-[min(300px,calc(100vw-2rem))] animate-fade rounded-2xl border border-line bg-paper p-2 shadow-soft"
        >
          {MOODS.map((m) => {
            const I = MOOD_ICON[m.id]
            const selected = m.id === mood
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  onChange(m.id)
                  setOpen(false)
                }}
                className={`flex w-full min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-start transition ${
                  selected ? 'bg-mist' : 'hover:bg-mist/60'
                }`}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ivory text-forest">
                  <I className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-forest">{m.title}</span>
                  <span className="block truncate text-xs text-muted">{m.description}</span>
                </span>
                {selected && <Check className="size-4 shrink-0 text-forest" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

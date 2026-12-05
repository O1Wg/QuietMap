import { Check, ChevronDown, Copy, Flag, MapPin, Printer } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { PLACE_BY_ID } from '../data/places'
import { tr } from '../i18n'
import type { Route } from '../types'
import { TURN_ICON } from '../utils/display'
import { formatDistance, formatDuration } from '../utils/format'
import { buildPath } from '../utils/geo'

/** The selected route's turns as a plain list, so you can read it before you set off. */
export function Directions({ route }: { route: Route }) {
  const path = buildPath(route)
  const rows = route.steps.map((m, i) => {
    const turn = tr(`turn.${m.type}`)
    const Icon = TURN_ICON[m.type]
    const prevAt = i ? path.cum[route.steps[i - 1].at] : 0
    return { Icon, text: m.name ? tr('nav.onto', { turn, name: m.name }) : turn, leg: path.cum[m.at] - prevAt, key: `${m.at}-${i}` }
  })
  const lastLeg = path.total - (route.steps.length ? path.cum[route.steps[route.steps.length - 1].at] : 0)

  const [copied, setCopied] = useState(false)
  const title = `${PLACE_BY_ID[route.from].name} ${tr('routes.to')} ${PLACE_BY_ID[route.to].name}`
  const lines = [
    tr('dir.start', { place: PLACE_BY_ID[route.from].name }),
    ...rows.map((r) => `${tr('dir.walk', { dist: formatDistance(r.leg) })}: ${r.text}`),
    `${tr('dir.walk', { dist: formatDistance(lastLeg) })}: ${tr('dir.arrive', { place: PLACE_BY_ID[route.to].name })}`,
  ]

  return (
    <>
    {/* A plain copy of the directions, only visible when printing (see index.css). */}
    {createPortal(
      <div className="qm-print-sheet">
        <h1>{title}</h1>
        <p>{formatDuration(route.durationMin)} · {formatDistance(route.distanceM)}</p>
        <ol>
          {lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
      </div>,
      document.body,
    )}
    <details className="group rounded-2xl bg-paper px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] font-semibold text-forest">
        {tr('dir.title', { n: route.steps.length })}
        <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ol className="m-0 mt-3 flex list-none flex-col gap-2.5 p-0 text-[13px]">
        <li className="flex items-center gap-2.5">
          <MapPin className="size-4 shrink-0 text-forest" aria-hidden="true" />
          <span className="font-semibold">{tr('dir.start', { place: PLACE_BY_ID[route.from].name })}</span>
        </li>
        {rows.map(({ Icon, text, leg, key }) => (
          <li key={key} className="flex items-start gap-2.5">
            <Icon className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
            <span>
              <span className="block text-[11px] text-muted">{tr('dir.walk', { dist: formatDistance(leg) })}</span>
              {text}
            </span>
          </li>
        ))}
        <li className="flex items-start gap-2.5">
          <Flag className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
          <span>
            <span className="block text-[11px] text-muted">{tr('dir.walk', { dist: formatDistance(lastLeg) })}</span>
            <span className="font-semibold">{tr('dir.arrive', { place: PLACE_BY_ID[route.to].name })}</span>
          </span>
        </li>
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText([title, ...lines.map((l, i) => `${i + 1}. ${l}`)].join('\n'))
              setCopied(true)
              window.setTimeout(() => setCopied(false), 2000)
            } catch {
              /* clipboard blocked: printing still works */
            }
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-forest transition hover:bg-mist"
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          <span aria-live="polite">{copied ? tr('dir.copied') : tr('dir.copy')}</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-forest transition hover:bg-mist"
        >
          <Printer className="size-4" aria-hidden="true" />
          {tr('dir.print')}
        </button>
      </div>
    </details>
    </>
  )
}

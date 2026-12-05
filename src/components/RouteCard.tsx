import { Sparkles } from 'lucide-react'
import type { Mood, Route, ScoredRoute } from '../types'
import { explainRoute, reasonFor, ROUTE_STYLE, tradeOff } from '../utils/display'
import { formatClock, formatDistance, formatDuration } from '../utils/format'
import { tr } from '../i18n'
import { bandLabel } from '../utils/scoring'

interface RouteCardProps {
  item: ScoredRoute
  fastest: Route | undefined
  mood: Mood
  selected: boolean
  hidden?: boolean
  onSelect: () => void
}

function ScoreRing({ score, color, label }: { score: number; color: string; label: string }) {
  const r = 21
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center" role="img" aria-label={label}>
      <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="27" cy="27" r={r} fill="none" stroke="var(--color-mist)" strokeWidth="5" />
        <circle
          cx="27"
          cy="27"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`}
          transform="rotate(-90 27 27)"
          style={{ transition: 'stroke-dasharray 0.5s ease' }}
        />
        <text x="27" y="32" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--color-forest)" fontFamily="Inter Variable, Inter, sans-serif">
          {score}
        </text>
      </svg>
      <span className="-mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">{tr('card.match')}</span>
    </div>
  )
}

function Attribute({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="m-0 min-h-[26px] text-[11px] font-medium leading-tight text-muted min-[360px]:min-h-0">{label}</p>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-mist" aria-hidden="true">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${value}%`, background: color }} />
      </div>
      <p className="m-0 mt-1 text-xs font-semibold text-forest">{bandLabel(value)}</p>
    </div>
  )
}

export function RouteCard({ item, fastest, mood, selected, hidden, onSelect }: RouteCardProps) {
  const { route, score, recommended } = item
  const style = ROUTE_STYLE[route.kind]
  const Icon = style.icon
  const trade = tradeOff(route, fastest)
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`w-full rounded-[20px] border-2 bg-paper p-4 text-start transition duration-200 active:scale-[0.99] ${
        selected ? 'border-forest shadow-soft' : 'border-line hover:border-sage'
      } ${hidden ? 'max-lg:hidden' : ''}`}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full text-white" style={{ background: style.color }}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="m-0 font-serif text-xl font-semibold leading-tight">{style.label}</h2>
            {recommended && (
              <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-semibold text-ivory">
                <Sparkles className="size-3" aria-hidden="true" />
                {tr('card.recommended')}
              </span>
            )}
          </div>
          <p className="m-0 mt-1 text-[15px] font-semibold">
            {formatDuration(route.durationMin)}
            <span className="mx-1.5 font-normal text-muted" aria-hidden="true">
              ·
            </span>
            <span className="font-normal text-muted">{formatDistance(route.distanceM)}</span>
          </p>
          <p className="m-0 text-xs text-muted">{tr('card.arriveBy', { time: formatClock(new Date(Date.now() + route.durationMin * 60_000)) })}</p>
        </div>
        <ScoreRing score={score} color={style.color} label={tr('card.matchLabel', { n: score })} />
      </div>

      {trade && (
        <p className="m-0 mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="rounded-full bg-mist px-2.5 py-1 font-semibold text-forest">{trade.cost}</span>
          {trade.gains.length > 0 && (
            <span className="font-medium text-sage-ink">
              {trade.gains.join(' · ')}
              <span className="font-normal text-muted">{tr('trade.than')}</span>
            </span>
          )}
        </p>
      )}

      <div className="mt-3 flex gap-3">
        <Attribute label={tr('card.noise')} value={route.attributes.noise} color={style.color} />
        <Attribute label={tr('card.crowd')} value={route.attributes.crowd} color={style.color} />
        <Attribute label={tr('card.nature')} value={route.attributes.greenery} color={style.color} />
      </div>

      <p className={`m-0 mt-3 text-[13px] leading-relaxed text-muted ${selected ? '' : 'line-clamp-2'}`}>
        {explainRoute(route, fastest)}
      </p>

      {recommended && (
        <p className="m-0 mt-3 rounded-xl bg-mist px-3 py-2 text-xs leading-relaxed text-forest">
          <span className="font-semibold">{tr('card.why')}</span>
          {reasonFor(route, mood)}
        </p>
      )}
    </button>
  )
}

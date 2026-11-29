import { Info } from 'lucide-react'

/** Plain-language disclosure that scores and movement are simulated. */
export function DemoNote({ children, className = '' }: { children?: string; className?: string }) {
  return (
    <p className={`flex items-start gap-2 text-xs leading-relaxed text-muted ${className}`}>
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>
        {children ??
          'Demo: noise, crowd and greenery scores are simulated for Al Malaz, Riyadh, and are not real measurements.'}
      </span>
    </p>
  )
}

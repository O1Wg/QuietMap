/** QuietMap mark: a pin holding a leaf. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#243D31" />
      <path
        d="M32 11c-8.3 0-15 6.4-15 14.6C17 36.8 32 54 32 54s15-17.2 15-28.4C47 17.4 40.3 11 32 11Z"
        fill="#87A98C"
      />
      <path d="M32 38c0-8.5 4.2-13.6 10.6-15.4C41.8 31 38.3 36 32 38Z" fill="#F5F3E9" />
      <path d="M32 38c0-6-3.1-10.2-8.4-11.2.1 6.2 3.2 10.4 8.4 11.2Z" fill="#DDE5D8" />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-serif text-[2rem] font-semibold leading-none tracking-tight text-forest ${className}`}>
      Quiet<span className="text-sage-ink">Map</span>
    </span>
  )
}

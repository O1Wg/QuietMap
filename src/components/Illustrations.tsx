function Pine({ x, y, s = 1, fill = '#243D31' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M0 -34 L-10 -14 H-5 L-14 4 H-6 L-17 24 H17 L6 4 H14 L5 -14 H10 Z" />
      <rect x="-2.5" y="24" width="5" height="9" rx="1" />
    </g>
  )
}

/** Welcome hero: a quiet hillside with a winding path and a single destination pin. */
export function ForestIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 340" className={className} role="img" aria-label="Rolling green hills with a winding path leading to a map pin">
      <defs>
        <clipPath id="qm-hero-clip">
          <circle cx="180" cy="170" r="140" />
        </clipPath>
      </defs>
      <circle cx="180" cy="170" r="140" fill="#DDE5D8" />
      <circle cx="262" cy="98" r="24" fill="#CBAD85" opacity="0.9" />
      <g clipPath="url(#qm-hero-clip)">
        <path d="M30 205 C 85 160, 150 172, 205 198 S 305 200, 340 168 L340 330 L30 330Z" fill="#BCCDB8" />
        <path d="M30 240 C 95 200, 170 216, 225 240 S 315 230, 340 212 L340 330 L30 330Z" fill="#87A98C" />
        <path d="M30 282 C 105 252, 180 268, 245 282 S 320 274, 340 262 L340 330 L30 330Z" fill="#4E7A5E" />
        <path
          d="M148 330 C 196 296, 112 272, 168 244 S 222 218, 196 196"
          fill="none"
          stroke="#F5F3E9"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="1 12"
        />
        <Pine x={82} y={226} s={0.85} />
        <Pine x={108} y={238} s={0.6} fill="#34543F" />
        <Pine x={282} y={224} s={0.9} />
        <Pine x={258} y={238} s={0.55} fill="#34543F" />
        <Pine x={60} y={290} s={1.1} fill="#1d3228" />
        <Pine x={304} y={292} s={1.2} fill="#1d3228" />
      </g>
      {/* destination pin */}
      <g transform="translate(196 170)">
        <path
          d="M0 -22 C-11 -22 -18 -14 -18 -5 C-18 8 0 26 0 26 C0 26 18 8 18 -5 C18 -14 11 -22 0 -22Z"
          fill="#243D31"
        />
        <path d="M0 6 C0 -4 5 -9 12 -11 C11 -2 7 4 0 6Z" fill="#F5F3E9" />
        <path d="M0 6 C0 -2 -4 -7 -10 -8 C-10 -1 -6 4 0 6Z" fill="#DDE5D8" />
      </g>
    </svg>
  )
}

/** Intro illustration: the same journey as a fast straight line and a calmer winding path. */
export function RouteContrastIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 340 230"
      className={className}
      role="img"
      aria-label="Two routes between the same places: a straight, fast one and a longer winding one through trees"
    >
      <defs>
        <clipPath id="qm-intro-clip">
          <rect width="340" height="230" rx="24" />
        </clipPath>
      </defs>
      <rect width="340" height="230" rx="24" fill="#DDE5D8" />
      <g clipPath="url(#qm-intro-clip)">
      <path d="M0 175 C70 150 140 170 200 160 S300 135 340 150 V230 H0Z" fill="#BCCDB8" />
      <path d="M0 205 C80 185 160 200 230 190 S310 175 340 182 V230 H0Z" fill="#87A98C" opacity="0.7" />
      </g>
      {/* fast route */}
      <path d="M52 168 L286 60" fill="none" stroke="#52668A" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 10" />
      {/* calm route */}
      <path
        d="M52 168 C 82 206, 126 190, 150 160 S 214 108, 250 120 S 282 80, 286 60"
        fill="none"
        stroke="#2E5E43"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <Pine x={118} y={196} s={0.5} />
      <Pine x={196} y={134} s={0.5} />
      <Pine x={236} y={146} s={0.42} fill="#34543F" />
      <Pine x={96} y={120} s={0.42} fill="#34543F" />
      {/* endpoints */}
      <circle cx="52" cy="168" r="11" fill="#243D31" stroke="#F5F3E9" strokeWidth="4" />
      <g transform="translate(286 56)">
        <path d="M0 -20 C-10 -20 -16 -13 -16 -5 C-16 7 0 22 0 22 C0 22 16 7 16 -5 C16 -13 10 -20 0 -20Z" fill="#CBAD85" stroke="#243D31" strokeWidth="3" />
        <circle cx="0" cy="-5" r="5" fill="#243D31" />
      </g>
      {/* labels */}
      <g fontFamily="Inter Variable, Inter, system-ui, sans-serif" fontSize="12" fontWeight="600">
        <rect x="150" y="68" width="82" height="24" rx="12" fill="#F5F3E9" />
        <text x="191" y="84" textAnchor="middle" fill="#52668A">Fastest</text>
        <rect x="58" y="206" width="104" height="24" rx="12" fill="#F5F3E9" />
        <text x="110" y="222" textAnchor="middle" fill="#2E5E43">Calmer path</text>
      </g>
    </svg>
  )
}

/** Arrival illustration: a quiet sun above gentle hills with a check mark. */
export function ArrivalIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" className={className} role="img" aria-label="A calm landscape with a check mark">
      <defs>
        <clipPath id="qm-arrive-clip">
          <circle cx="110" cy="110" r="100" />
        </clipPath>
      </defs>
      <circle cx="110" cy="110" r="100" fill="#DDE5D8" />
      <g clipPath="url(#qm-arrive-clip)">
        <circle cx="150" cy="70" r="20" fill="#CBAD85" opacity="0.9" />
        <path d="M0 140 C40 112 80 124 118 140 S190 142 220 120 V220 H0Z" fill="#BCCDB8" />
        <path d="M0 166 C50 140 100 160 150 168 S200 160 220 150 V220 H0Z" fill="#87A98C" />
        <path d="M0 196 C60 176 120 190 220 182 V220 H0Z" fill="#4E7A5E" />
      </g>
      <circle cx="110" cy="104" r="30" fill="#243D31" />
      <path d="M96 105 L106 115 L125 94" fill="none" stroke="#F5F3E9" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  icon?: ReactNode
  iconRight?: ReactNode
  full?: boolean
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-forest text-ivory hover:bg-forest-soft shadow-soft',
  secondary: 'bg-paper text-forest border border-forest/30 hover:bg-mist',
  ghost: 'text-forest hover:bg-forest/8',
  danger: 'bg-paper text-forest border border-forest/30 hover:bg-mist',
}

/** Pill button with a 48px minimum touch target. */
export function Button({
  variant = 'primary',
  icon,
  iconRight,
  full = true,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${
        full ? 'w-full' : ''
      } ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
}

/** Round 44px icon button; `label` is the accessible name. */
export function IconButton({ label, children, className = '', type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`grid size-11 shrink-0 place-items-center rounded-full bg-paper text-forest shadow-soft transition duration-200 hover:bg-mist active:scale-95 disabled:opacity-45 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

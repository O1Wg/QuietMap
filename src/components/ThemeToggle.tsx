import { useState } from 'react'
import { tr } from '../i18n'
import { getTheme, setTheme } from '../utils/theme'

/** Switch for the dark appearance. */
export function ThemeToggle() {
  const [dark, setDark] = useState(getTheme() === 'dark')
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wider text-muted">
      <span>{tr('theme.dark')}</span>
      <input
        type="checkbox"
        role="switch"
        checked={dark}
        onChange={(e) => {
          setTheme(e.target.checked ? 'dark' : 'light')
          setDark(e.target.checked)
        }}
        className="size-5 accent-[#2e5e43]"
      />
    </label>
  )
}

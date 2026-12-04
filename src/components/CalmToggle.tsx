import { useState } from 'react'
import { tr } from '../i18n'
import { isCalm, setCalm } from '../utils/calm'

/** Switch for calm motion: turns off animations and map fly-overs. */
export function CalmToggle() {
  const [on, setOn] = useState(isCalm())
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wider text-muted">
      <span>{tr('calm.label')}</span>
      <input
        type="checkbox"
        role="switch"
        checked={on}
        onChange={(e) => {
          setCalm(e.target.checked)
          setOn(e.target.checked)
        }}
        className="size-5 accent-[#2e5e43]"
      />
    </label>
  )
}

import { Languages } from 'lucide-react'
import { getLang, setLang, tr } from '../i18n'

/** Switches between English and Arabic. The label shows the language you would switch to, written in that language. */
export function LanguageToggle({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      lang={getLang() === 'ar' ? 'en' : 'ar'}
      aria-label={tr('lang.switchLabel')}
      onClick={() => setLang(getLang() === 'ar' ? 'en' : 'ar')}
      className={`pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-semibold text-forest shadow-soft transition hover:bg-mist active:scale-[0.98] ${className}`}
    >
      <Languages className="size-[18px]" aria-hidden="true" />
      {tr('lang.switch')}
    </button>
  )
}

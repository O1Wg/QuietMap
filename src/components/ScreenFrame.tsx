import type { ReactNode } from 'react'

/**
 * Frame for non-map screens: a full-height column on phones, a softly elevated
 * "card" centred on larger screens so the design stays coherent on desktop.
 */
export function ScreenFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-dvh w-full items-stretch justify-center bg-ivory lg:bg-mist lg:p-6">
      <main
        id="main-content"
        tabIndex={-1}
        className={`relative flex w-full max-w-[480px] flex-col bg-ivory px-6 pb-8 pt-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto lg:rounded-[32px] lg:shadow-soft qm-scroll ${className}`}
      >
        {children}
      </main>
    </div>
  )
}

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useMediaQuery } from '../utils/useMediaQuery'
import type { Insets } from './MapView'

interface MapLayoutProps {
  /** Renders the map; receives the area covered by overlays so it can frame content. */
  map: (insets: Insets) => ReactNode
  /** Floating controls over the top of the map (back button, mood chip, ...). */
  topBar: ReactNode
  /** Sheet content. On phones it is a bottom sheet, on desktop a side panel. */
  children: ReactNode
  label: string
  /** Height reserved at the top of the map on phones (taller top bars need more). */
  topInset?: number
  /** Stack top bar items vertically instead of in a row. */
  stackTopBar?: boolean
}

/**
 * Responsive map screen: full-bleed map with a bottom sheet on phones,
 * and a left-hand panel beside the map from 1024px up.
 */
export function MapLayout({ map, topBar, children, label, topInset = 72, stackTopBar = false }: MapLayoutProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const sheetRef = useRef<HTMLElement>(null)
  const [sheetH, setSheetH] = useState(0)

  useLayoutEffect(() => {
    const el = sheetRef.current
    if (!el) return
    const update = () => setSheetH(el.offsetHeight)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const insets: Insets = isDesktop
    ? { top: stackTopBar ? topInset : 64, right: 0, bottom: 0, left: 0 }
    : { top: topInset, right: 0, bottom: sheetH, left: 0 }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-ivory lg:flex-row-reverse">
      <div className="relative isolate z-0 min-h-0 flex-1 max-lg:absolute max-lg:inset-0">
        {map(insets)}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-[460] flex gap-3 p-4 ${
            stackTopBar ? 'flex-col items-stretch lg:max-w-[460px]' : 'items-start'
          }`}
        >
          {topBar}
        </div>
      </div>

      <section
        id="main-content"
        tabIndex={-1}
        ref={sheetRef}
        aria-label={label}
        className="qm-scroll relative z-10 flex flex-col bg-ivory max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:max-h-[60dvh] max-lg:rounded-t-[28px] max-lg:shadow-sheet lg:w-[440px] lg:shrink-0 lg:border-e lg:border-line lg:shadow-soft"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-forest/20 lg:hidden" aria-hidden="true" />
        {children}
      </section>
    </div>
  )
}

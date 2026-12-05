import { ChevronLeft, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, IconButton } from '../components/Button'
import { DemoNote } from '../components/DemoNote'
import { MapLayout } from '../components/MapLayout'
import { MapView } from '../components/MapView'
import { MoodSwitcher } from '../components/MoodSwitcher'
import { UnitsToggle } from '../components/UnitsToggle'
import { BackupData } from '../components/BackupData'
import { EraseData } from '../components/EraseData'
import { LiveConditions } from '../components/LiveConditions'
import type { SavedTrip } from '../utils/saved'
import { ThemeToggle } from '../components/ThemeToggle'
import { CalmToggle } from '../components/CalmToggle'
import { PaceToggle } from '../components/PaceToggle'
import { SavedTrips } from '../components/SavedTrips'
import { WalkHistory } from '../components/WalkHistory'
import { PlaceSelect } from '../components/PlaceSelect'
import { LanguageToggle } from '../components/LanguageToggle'
import { getDistrictName, PLACES, PLACE_BY_ID } from '../data/places'
import { tr } from '../i18n'
import type { Mood } from '../types'
import { PLACE_ICON } from '../utils/display'

interface ExploreScreenProps {
  mood: Mood
  originId: string | null
  destinationId: string | null
  onMood: (m: Mood) => void
  onOrigin: (id: string | null) => void
  onDestination: (id: string | null) => void
  onFind: () => void
  onBack: () => void
}

export function ExploreScreen({
  mood,
  originId,
  destinationId,
  onMood,
  onOrigin,
  onDestination,
  onFind,
  onBack,
}: ExploreScreenProps) {
  const [active, setActive] = useState<'origin' | 'destination'>(originId ? 'destination' : 'origin')

  const setOrigin = (id: string) => {
    onOrigin(id)
    if (destinationId === id) onDestination(null)
    setActive('destination')
  }
  const setDestination = (id: string) => {
    onDestination(id)
    if (originId === id) onOrigin(null)
  }
  const onPlaceClick = (id: string) => {
    if (active === 'origin') setOrigin(id)
    else if (id !== originId) setDestination(id)
  }
  const openTrip = (t: SavedTrip) => {
    onMood(t.mood)
    onOrigin(t.from)
    onDestination(t.to)
    onFind()
  }
  const swap = () => {
    onOrigin(destinationId)
    onDestination(originId)
  }

  const fitPoints = useMemo(() => {
    const ids = [originId, destinationId].filter(Boolean) as string[]
    return ids.length === 2 ? ids.map((id) => [PLACE_BY_ID[id].lat, PLACE_BY_ID[id].lng] as [number, number]) : undefined
  }, [originId, destinationId])

  const destination = destinationId ? PLACE_BY_ID[destinationId] : null
  const DestIcon = destination ? PLACE_ICON[destination.kind] : null
  const ready = !!originId && !!destinationId

  return (
    <MapLayout
      label={tr('explore.label')}
      topBar={
        <>
          <span className="pointer-events-auto">
            <IconButton label={tr('explore.backToMood')} onClick={onBack}>
              <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
            </IconButton>
          </span>
          <MoodSwitcher mood={mood} onChange={onMood} />
          <LanguageToggle className="ms-auto" />
        </>
      }
      map={(insets) => (
        <MapView
          places={PLACES}
          originId={originId}
          destinationId={destinationId}
          onPlaceClick={onPlaceClick}
          fitPoints={fitPoints}
          fitKey={`explore-${originId}-${destinationId}`}
          insets={insets}
        />
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5 pt-4 qm-scroll">
        <div>
          <p className="m-0 text-xs font-semibold uppercase tracking-wider text-muted">{getDistrictName()}</p>
          <h1 className="m-0 mt-1 font-serif text-[1.6rem] font-semibold leading-tight">{tr('explore.where')}</h1>
        </div>

        <PlaceSelect
          originId={originId}
          destinationId={destinationId}
          active={active}
          onActive={setActive}
          onOrigin={setOrigin}
          onDestination={setDestination}
          onSwap={swap}
        />

        <div aria-live="polite" className="min-h-[44px]">
          {destination && DestIcon ? (
            <div className="flex items-center gap-3 rounded-2xl bg-mist/70 p-3 animate-fade">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-paper text-forest">
                <DestIcon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="m-0 truncate text-sm font-semibold">{destination.name}</p>
                <p className="m-0 text-xs text-muted">{destination.blurb}</p>
              </div>
            </div>
          ) : (
            <p className="m-0 text-sm text-muted">
              {active === 'origin'
                ? tr('explore.tapStart')
                : tr('explore.tapDest')}
            </p>
          )}
        </div>

        <Button disabled={!ready} onClick={onFind} icon={<Search className="size-5" aria-hidden="true" />}>
          {tr('explore.find')}
        </Button>
        <PaceToggle />
        <UnitsToggle />
        <CalmToggle />
        <ThemeToggle />
        <LiveConditions />
        <BackupData />
        <EraseData />
        <SavedTrips onOpen={openTrip} />
        <WalkHistory onOpen={openTrip} />
        <DemoNote />
      </div>
    </MapLayout>
  )
}

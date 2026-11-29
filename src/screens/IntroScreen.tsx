import { ArrowRight, ChevronLeft } from 'lucide-react'
import { Button } from '../components/Button'
import { DemoNote } from '../components/DemoNote'
import { RouteContrastIllustration } from '../components/Illustrations'
import { ScreenFrame } from '../components/ScreenFrame'
import { StepDots } from '../components/StepDots'

export function IntroScreen({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  return (
    <ScreenFrame>
      <div className="flex flex-1 flex-col animate-fade">
        <StepDots current={1} />

        <div className="flex flex-1 flex-col justify-center gap-8 py-8">
          <RouteContrastIllustration className="w-full" />
          <div className="animate-rise flex flex-col gap-3">
            <h1 className="m-0 font-serif text-[1.9rem] font-semibold leading-tight">Comfort comes first.</h1>
            <p className="m-0 text-base leading-relaxed text-muted">
              Not every journey needs to be the fastest. Discover routes that match the way you want to travel.
            </p>
          </div>
          <DemoNote>
            QuietMap is a hackathon demo set in Al Malaz, Riyadh. Route comfort scores and the navigation movement are
            simulated.
          </DemoNote>
        </div>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            full={false}
            className="px-5"
            onClick={onBack}
            icon={<ChevronLeft className="size-5" aria-hidden="true" />}
          >
            Back
          </Button>
          <Button onClick={onNext} iconRight={<ArrowRight className="size-5" aria-hidden="true" />}>
            Continue
          </Button>
        </div>
      </div>
    </ScreenFrame>
  )
}

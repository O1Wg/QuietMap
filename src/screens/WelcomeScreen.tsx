import { ArrowRight } from 'lucide-react'
import { Button } from '../components/Button'
import { ForestIllustration } from '../components/Illustrations'
import { LogoMark, Wordmark } from '../components/Logo'
import { ScreenFrame } from '../components/ScreenFrame'
import { StepDots } from '../components/StepDots'

export function WelcomeScreen({ onNext }: { onNext: () => void }) {
  return (
    <ScreenFrame>
      <div className="flex flex-1 flex-col items-center text-center animate-fade">
        <div className="flex w-full flex-1 items-center justify-center py-4">
          <ForestIllustration className="w-full max-w-[340px]" />
        </div>

        <div className="mt-2 flex flex-col items-center gap-4 animate-rise">
          <LogoMark size={44} />
          <h1 className="m-0">
            <Wordmark className="text-[2.5rem]" />
          </h1>
          <p className="m-0 font-serif text-xl italic text-forest">Find your own pace.</p>
          <p className="m-0 max-w-[30ch] text-[15px] leading-relaxed text-muted">
            Navigation that values how a journey feels, not only how fast it is.
          </p>
        </div>

        <div className="mt-8 w-full space-y-5">
          <StepDots current={0} />
          <Button onClick={onNext} iconRight={<ArrowRight className="size-5" aria-hidden="true" />}>
            Get started
          </Button>
        </div>
      </div>
    </ScreenFrame>
  )
}

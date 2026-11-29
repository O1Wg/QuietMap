export function StepDots({ current, total = 3 }: { current: number; total?: number }) {
  return (
    <div className="flex items-center justify-center gap-2" role="img" aria-label={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'w-6 bg-forest' : 'w-2 bg-forest/25'}`}
        />
      ))}
    </div>
  )
}

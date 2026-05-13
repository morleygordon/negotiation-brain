export function SatisfactionStars({ value = 0 }) {
  return (
    <div className="flex flex-wrap gap-1">
      {Array.from({ length: 10 }).map((_, index) => (
        <span key={index} className={index < value ? 'text-[var(--nb-gold)]' : 'text-white/15'}>
          ★
        </span>
      ))}
    </div>
  )
}

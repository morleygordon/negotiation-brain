import { cn } from '../../utils/helpers'

export function Card({ className, children }) {
  return (
    <div
      className={cn(
        'rounded-[28px] border border-white/6 bg-[var(--nb-card)] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.35)]',
        className,
      )}
    >
      {children}
    </div>
  )
}

import { cn } from '../../utils/helpers'

export function Badge({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.2em]',
        className,
      )}
    >
      {children}
    </span>
  )
}

import { forwardRef } from 'react'
import { cn } from '../../utils/helpers'

const variants = {
  primary: 'bg-[var(--nb-gold)] text-black hover:bg-[#ddbf67]',
  secondary: 'border border-white/10 bg-white/5 text-[var(--nb-text)] hover:bg-white/[0.08]',
  ghost: 'text-[var(--nb-muted)] hover:bg-white/[0.06] hover:text-[var(--nb-text)]',
  danger: 'bg-rose-500/15 text-rose-200 hover:bg-rose-500/25',
}

export const Button = forwardRef(function Button(
  { as: Component = 'button', className, variant = 'primary', size = 'md', type = 'button', ...props },
  ref,
) {
  return (
    <Component
      ref={ref}
      type={Component === 'button' ? type : undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 font-medium transition duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'h-9 text-sm' : 'h-11 text-sm',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
})

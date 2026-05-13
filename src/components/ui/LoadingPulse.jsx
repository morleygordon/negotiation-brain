import { motion } from 'framer-motion'
import { getDailyTipFallback } from '../../utils/helpers'

export function LoadingPulse({ label = 'Consulting the council...' }) {
  const fallback = getDailyTipFallback(label)

  return (
    <div className="space-y-4 rounded-[28px] border border-white/8 bg-white/[0.03] p-5">
      <div className="flex items-center gap-3">
        <div className="h-2 w-2 rounded-full bg-[var(--nb-gold)]" />
        <p className="text-sm uppercase tracking-[0.3em] text-[var(--nb-muted)]">{label}</p>
      </div>
      <p className="font-display text-2xl text-[var(--nb-text)]">{fallback.persona}</p>
      <p className="text-sm leading-7 text-[var(--nb-muted)]">{fallback.quote}</p>
      <motion.div
        className="h-px rounded-full bg-[var(--nb-gold)]"
        initial={{ scaleX: 0.2, opacity: 0.4 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ repeat: Infinity, duration: 1.2, repeatType: 'reverse' }}
      />
    </div>
  )
}

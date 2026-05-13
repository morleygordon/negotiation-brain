import { getPowerAlignment } from '../../utils/helpers'

export function PowerBalanceIndicator({ powerBalance }) {
  const alignment = getPowerAlignment(powerBalance)

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-[var(--nb-muted)]">
        <span>You</span>
        <span>Balance</span>
        <span>Them</span>
      </div>
      <div className="relative h-2 rounded-full bg-white/[0.06]">
        <div className="absolute inset-y-0 left-0 w-full rounded-full bg-gradient-to-r from-[var(--nb-gold)]/20 via-[var(--nb-gold)]/40 to-[var(--nb-gold)]/20" />
        <div
          className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-[var(--nb-gold)] bg-black shadow-[0_0_0_4px_rgba(201,168,76,0.12)]"
          style={{ left: `calc(${alignment}% - 8px)` }}
        />
      </div>
    </div>
  )
}

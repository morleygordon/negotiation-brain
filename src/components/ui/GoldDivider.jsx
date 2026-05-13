export function GoldDivider({ label }) {
  return (
    <div className="flex items-center gap-4">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--nb-gold)] to-transparent opacity-80" />
      {label ? <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--nb-muted)]">{label}</span> : null}
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--nb-gold)] to-transparent opacity-80" />
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GoldDivider } from '../components/ui/GoldDivider'
import { PowerBalanceIndicator } from '../components/ui/PowerBalanceIndicator'
import { useBrainStore } from '../hooks/useBrainStore'
import { useClaudeAPI } from '../hooks/useClaudeAPI'
import {
  TRAINING_GAMES,
  formatDate,
  formatRelativeDays,
  getDailyTipFallback,
  getStatusTone,
  getUpcomingNegotiations,
  titleCase,
} from '../utils/helpers'

export function Dashboard() {
  const { negotiations, stats, onboarding, setOnboarding, userProfile } = useBrainStore()
  const { generateDailyTip, isLoading } = useClaudeAPI()
  const [tip, setTip] = useState(() => getDailyTipFallback())
  const [draft, setDraft] = useState(onboarding)

  const activeNegotiations = negotiations.filter((item) => ['preparing', 'active', 'paused'].includes(item.status))
  const recentVaultEntries = negotiations.slice(0, 4)
  const upcoming = getUpcomingNegotiations(negotiations)

  useEffect(() => {
    let cancelled = false

    generateDailyTip().then((nextTip) => {
      if (!cancelled && nextTip?.text) {
        setTip({ persona: nextTip.persona, quote: nextTip.text })
      }
    })

    return () => {
      cancelled = true
    }
  }, [generateDailyTip])

  if (!onboarding.completed && negotiations.length === 0) {
    return (
      <div className="mx-auto max-w-5xl">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6 p-8 md:p-10">
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Welcome</p>
              <h2 className="font-display text-5xl leading-none text-[var(--nb-text)] md:text-7xl">
                Your private negotiation command center.
              </h2>
              <p className="max-w-2xl text-base leading-8 text-[var(--nb-muted)]">
                Capture every deal, pressure-test strategy with the council, and build a working model of how you negotiate over time.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.2em] text-[var(--nb-muted)]">Name</span>
                  <input
                    value={draft.name}
                    onChange={(event) => setDraft((previous) => ({ ...previous, name: event.target.value }))}
                    className="nb-input"
                    placeholder="Morley"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.2em] text-[var(--nb-muted)]">Primary contexts</span>
                  <select
                    value={draft.contexts}
                    onChange={(event) => setDraft((previous) => ({ ...previous, contexts: event.target.value }))}
                    className="nb-select"
                  >
                    <option value="all">All</option>
                    <option value="work">Work</option>
                    <option value="business">Business</option>
                    <option value="personal">Personal</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setOnboarding({ ...draft, completed: true })}>Enter Command Center</Button>
                <Button as={Link} to="/train" variant="secondary">
                  Explore Training Games
                </Button>
              </div>
            </div>

            <div className="border-l border-white/6 bg-white/[0.03] p-8 md:p-10">
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Today&apos;s Negotiation Tip</p>
              <p className="mt-4 font-display text-4xl text-[var(--nb-gold)]">{tip.persona}</p>
              <p className="mt-6 text-base leading-8 text-[var(--nb-text)]">{tip.quote}</p>
              <div className="mt-10">
                <GoldDivider label={isLoading ? 'Refreshing' : 'Ready'} />
              </div>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Card>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Active Negotiations</p>
                <h2 className="font-display text-4xl text-[var(--nb-text)]">Live Deals</h2>
              </div>
              <Button as={Link} to="/new">
                New Negotiation
              </Button>
            </div>

            <div className="space-y-4">
              {activeNegotiations.length ? (
                activeNegotiations.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[24px] border border-white/6 bg-black/20 p-4 transition hover:border-[var(--nb-gold)]/30 hover:bg-black/35"
                  >
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <Link to={`/negotiation/${item.id}`} className="font-display text-2xl text-[var(--nb-text)] hover:text-[var(--nb-gold)]">
                          {item.title}
                        </Link>
                        <p className="text-sm text-[var(--nb-muted)]">
                          {item.counterparty?.name || 'Unknown'} · {titleCase(item.type)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusTone(item.status)}>{item.status}</Badge>
                        <span className="text-sm text-[var(--nb-muted)]">{formatRelativeDays(item.createdAt)} active</span>
                      </div>
                    </div>
                    <PowerBalanceIndicator powerBalance={item.powerBalance} />
                    <div className="mt-4 flex items-center justify-between text-sm text-[var(--nb-muted)]">
                      <span>Prep room ready</span>
                      <Link to={`/prep/${item.id}`} className="inline-flex items-center gap-2 text-[var(--nb-gold)]">
                        Open Prep Room
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[24px] border border-dashed border-white/10 p-8 text-center text-[var(--nb-muted)]">
                  No live negotiations yet. Start by logging the next one you care about.
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-3 text-[var(--nb-gold)]">
              <Sparkles size={18} />
              <p className="text-[10px] uppercase tracking-[0.35em]">Today&apos;s Tip</p>
            </div>
            <p className="mt-4 font-display text-3xl text-[var(--nb-text)]">{tip.persona}</p>
            <p className="mt-4 text-sm leading-7 text-[var(--nb-muted)]">{tip.quote}</p>
          </Card>

          <Card>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Stats At A Glance</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ['Total Logged', stats.total],
                ['Win Rate', `${stats.winRate}%`],
                ['Avg Satisfaction', stats.avgSatisfaction || 'n/a'],
                ['Most Common Type', titleCase(stats.mostNegotiatedType)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--nb-muted)]">{label}</p>
                  <p className="mt-2 font-display text-3xl text-[var(--nb-text)]">{value}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Your Negotiating Style</p>
            <p className="mt-4 font-display text-3xl text-[var(--nb-text)]">{userProfile.closestNegotiator}</p>
            <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">{userProfile.naturalStyle}</p>
          </Card>

          <Card>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Upcoming</p>
            <div className="mt-4 space-y-3">
              {upcoming.length ? (
                upcoming.map((item) => (
                  <div key={item.id} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                    <p className="font-medium text-[var(--nb-text)]">{item.title}</p>
                    <p className="text-sm text-[var(--nb-muted)]">{formatDate(item.upcomingDate)}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[var(--nb-muted)]">No tagged dates approaching.</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <div className="mb-5 flex items-center justify-between">
          <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Recent Vault Entries</p>
          <Link to="/vault" className="text-sm text-[var(--nb-gold)]">
            Open Vault
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {recentVaultEntries.length ? (
            recentVaultEntries.map((item) => (
              <Link key={item.id} to={`/negotiation/${item.id}`} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                <p className="font-medium text-[var(--nb-text)]">{item.title}</p>
                <p className="mt-2 text-sm text-[var(--nb-muted)]">
                  {titleCase(item.type)} · {formatDate(item.updatedAt)}
                </p>
              </Link>
            ))
          ) : (
            <p className="text-sm text-[var(--nb-muted)]">The vault will begin to fill as you log negotiations.</p>
          )}
        </div>
      </Card>

      <Card>
        <p className="mb-5 text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Training Games</p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {TRAINING_GAMES.map((game) => (
            <Link key={game.id} to={`/train/${game.id}`} className="rounded-[22px] border border-white/6 bg-black/20 p-4 transition hover:border-[var(--nb-gold)]/30">
              <p className="font-display text-2xl text-[var(--nb-text)]">{game.name}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--nb-muted)]">{game.concept}</p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}

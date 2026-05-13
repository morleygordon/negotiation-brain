import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { LoadingPulse } from '../components/ui/LoadingPulse'
import { useCounterparties } from '../hooks/useCounterparties'
import { useNegotiations } from '../hooks/useNegotiations'
import { useClaudeAPI } from '../hooks/useClaudeAPI'
import { formatDate, getRelationshipBriefFallback, getRelationshipHealth, getRelationshipTimeline } from '../utils/helpers'

export function CounterpartyDetail() {
  const { id } = useParams()
  const { getCounterpartyById, updateCounterparty } = useCounterparties()
  const { negotiations } = useNegotiations()
  const { generateRelationshipBrief, isLoading, error } = useClaudeAPI()
  const [now] = useState(() => Date.now())
  const counterparty = getCounterpartyById(id)
  const relatedNegotiations = negotiations.filter((item) => item.counterparty?.profileId === id)

  if (!counterparty) {
    return (
      <Card>
        <p className="font-display text-4xl text-[var(--nb-text)]">Counterparty not found.</p>
      </Card>
    )
  }

  const relationshipHealth = getRelationshipHealth(counterparty, negotiations)
  const needsMaintenance = now - new Date(counterparty.lastInteraction).getTime() > 60 * 86400000
  const timeline = getRelationshipTimeline(counterparty, negotiations)
  const relationshipBrief = counterparty.aiRelationshipBrief || getRelationshipBriefFallback(counterparty, negotiations)

  async function refreshRelationshipBrief() {
    const response = await generateRelationshipBrief(counterparty, relatedNegotiations)
    updateCounterparty(counterparty.id, { aiRelationshipBrief: response })
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Counterparty Detail</p>
            <h2 className="font-display text-5xl text-[var(--nb-text)]">{counterparty.name}</h2>
            <p className="mt-2 text-sm text-[var(--nb-muted)]">{counterparty.organization || 'Independent'}</p>
          </div>
          <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
            <p className="nb-label">Relationship Health</p>
            <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{relationshipHealth}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Relationship Brief</p>
            <Button variant="secondary" size="sm" onClick={refreshRelationshipBrief} disabled={isLoading}>
              Refresh Brief
            </Button>
          </div>
          {isLoading ? <LoadingPulse label="Building relationship brief..." /> : null}
          <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--nb-muted)]">{relationshipBrief}</p>
          {error ? <div className="rounded-[22px] border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-100">{error}</div> : null}
          {needsMaintenance ? (
            <div className="rounded-[22px] border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
              Relationship maintenance alert: no logged interaction in 60+ days.
            </div>
          ) : null}
          <div className="space-y-3 text-sm text-[var(--nb-muted)]">
            <p>
              <span className="text-[var(--nb-text)]">Known tendencies:</span> {counterparty.knownTendencies || 'Not logged yet.'}
            </p>
            <p>
              <span className="text-[var(--nb-text)]">Pressure points:</span> {counterparty.pressurePoints || 'Not logged yet.'}
            </p>
            <p>
              <span className="text-[var(--nb-text)]">Constraints:</span> {counterparty.constraints || 'Not logged yet.'}
            </p>
            <p>
              <span className="text-[var(--nb-text)]">What works:</span> {counterparty.whatWorked || 'Not logged yet.'}
            </p>
            <p>
              <span className="text-[var(--nb-text)]">What to avoid:</span> {counterparty.whatFailed || 'Not logged yet.'}
            </p>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Negotiation History</p>
            <Button as={Link} to="/new" variant="secondary" size="sm">
              New Negotiation
            </Button>
          </div>
          <div className="space-y-3">
            {relatedNegotiations.length ? (
              relatedNegotiations.map((item) => (
                <Link key={item.id} to={`/negotiation/${item.id}`} className="block rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="font-medium text-[var(--nb-text)]">{item.title}</p>
                  <p className="mt-2 text-sm text-[var(--nb-muted)]">
                    {formatDate(item.updatedAt)} · {item.status}
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-sm text-[var(--nb-muted)]">No negotiations logged with this counterparty yet.</p>
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card className="space-y-4">
          <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Equity Timeline</p>
          <div className="space-y-3">
            {timeline.length ? (
              timeline.map((item, index) => (
                <div key={`${item.date}-${item.title}-${index}`} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="font-medium text-[var(--nb-text)]">{item.title}</p>
                  <p className="mt-2 text-sm text-[var(--nb-muted)]">
                    {item.date} · {item.outcome}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--nb-muted)]">Timeline will populate after the first negotiation with this counterparty.</p>
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Working Notes</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">What works with {counterparty.name}</p>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
                {counterparty.whatWorked || 'Calm pacing, specific tradeoffs, and clear summaries of the agreement.'}
              </p>
            </div>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">What to avoid</p>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
                {counterparty.whatFailed || 'Reactive language, unbounded concessions, and assuming the first objection is the real objection.'}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

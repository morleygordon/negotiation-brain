import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useCounterparties } from '../hooks/useCounterparties'
import { useNegotiations } from '../hooks/useNegotiations'
import { formatDate, getEquityTone, getRelationshipHealth, titleCase } from '../utils/helpers'

export function CounterpartyCRM() {
  const { counterparties } = useCounterparties()
  const { negotiations } = useNegotiations()

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Relationship CRM</p>
            <h2 className="font-display text-4xl text-[var(--nb-text)]">Counterparties</h2>
          </div>
          <Button as={Link} to="/new">
            Log Negotiation
          </Button>
        </div>
      </Card>

      <div className="grid gap-4">
        {counterparties.length ? (
          counterparties.map((item) => {
            const negotiationCount = negotiations.filter((negotiation) => negotiation.counterparty?.profileId === item.id).length
            const health = getRelationshipHealth(item, negotiations)

            return (
              <Link key={item.id} to={`/counterparties/${item.id}`}>
                <Card className="transition hover:border-[var(--nb-gold)]/30">
                  <div className="grid gap-4 md:grid-cols-[1.3fr_0.7fr] md:items-center">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full ${getEquityTone(item.relationshipEquity)}`} />
                        <p className="font-display text-3xl text-[var(--nb-text)]">{item.name}</p>
                      </div>
                      <p className="mt-2 text-sm text-[var(--nb-muted)]">
                        {item.organization || 'Independent'} · {titleCase(item.relationship)}
                      </p>
                      <p className="mt-3 text-sm text-[var(--nb-muted)]">
                        Last interaction {formatDate(item.lastInteraction)} · {negotiationCount} logged negotiations
                      </p>
                    </div>

                    <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                      <p className="nb-label">Relationship Health</p>
                      <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{health}</p>
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })
        ) : (
          <Card>
            <p className="text-sm text-[var(--nb-muted)]">
              No counterparties yet. They will populate automatically as you log negotiations.
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { SatisfactionStars } from '../components/ui/SatisfactionStars'
import { useNegotiations } from '../hooks/useNegotiations'
import { formatDate, getCounterpartyList, getDateRangeMatch, getNegotiationStats, titleCase } from '../utils/helpers'

export function NegotiationVault() {
  const { negotiations } = useNegotiations()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('all')
  const [counterparty, setCounterparty] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [minSatisfaction, setMinSatisfaction] = useState(0)
  const [sort, setSort] = useState('updatedAt')
  const stats = getNegotiationStats(negotiations)
  const counterparties = getCounterpartyList(negotiations)

  const filtered = negotiations
    .filter((item) => (status === 'all' ? true : item.status === status))
    .filter((item) => (type === 'all' ? true : item.type === type))
    .filter((item) => (counterparty === 'all' ? true : item.counterparty?.name === counterparty))
    .filter((item) => getDateRangeMatch(item.updatedAt, dateRange))
    .filter((item) => Number(item.outcomeSatisfaction || 0) >= minSatisfaction)
    .filter((item) => {
      const haystack = `${item.title} ${item.context} ${item.counterparty?.name}`.toLowerCase()
      return haystack.includes(query.toLowerCase())
    })
    .sort((a, b) => {
      if (sort === 'satisfaction') return Number(b.outcomeSatisfaction) - Number(a.outcomeSatisfaction)
      if (sort === 'counterparty') return (a.counterparty?.name || '').localeCompare(b.counterparty?.name || '')
      if (sort === 'type') return a.type.localeCompare(b.type)
      return new Date(b.updatedAt) - new Date(a.updatedAt)
    })

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Vault Stats</p>
        <div className="mt-4 grid gap-4 md:grid-cols-4">
          {[
            ['Total negotiations', stats.total],
            ['Win rate', `${stats.winRate}%`],
            ['Avg satisfaction', stats.avgSatisfaction || 'n/a'],
            ['Most negotiated type', titleCase(stats.mostNegotiatedType)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">{label}</p>
              <p className="mt-2 font-display text-3xl text-[var(--nb-text)]">{value}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="grid gap-4 lg:grid-cols-6">
          <input className="nb-input lg:col-span-2" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search negotiations" />
          <select className="nb-select" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {['preparing', 'active', 'paused', 'won', 'lost', 'partial', 'abandoned'].map((item) => (
              <option key={item} value={item}>
                {titleCase(item)}
              </option>
            ))}
          </select>
          <select className="nb-select" value={type} onChange={(event) => setType(event.target.value)}>
            <option value="all">All types</option>
            {['salary', 'contract', 'partnership', 'real_estate', 'personal', 'legal', 'creative', 'other'].map((item) => (
              <option key={item} value={item}>
                {titleCase(item)}
              </option>
            ))}
          </select>
          <select className="nb-select" value={counterparty} onChange={(event) => setCounterparty(event.target.value)}>
            <option value="all">All counterparties</option>
            {counterparties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select className="nb-select" value={dateRange} onChange={(event) => setDateRange(event.target.value)}>
            <option value="all">All dates</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <div className="grid gap-4 md:grid-cols-2 lg:col-span-6">
            <label className="space-y-2">
              <span className="nb-label">Minimum Satisfaction ({minSatisfaction}/10)</span>
              <input
                className="w-full accent-[var(--nb-gold)]"
                type="range"
                min="0"
                max="10"
                value={minSatisfaction}
                onChange={(event) => setMinSatisfaction(Number(event.target.value))}
              />
            </label>
            <label className="space-y-2">
              <span className="nb-label">Sort By</span>
              <select className="nb-select" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="updatedAt">Date</option>
                <option value="satisfaction">Satisfaction</option>
                <option value="type">Type</option>
                <option value="counterparty">Counterparty</option>
              </select>
            </label>
          </div>
        </div>
      </Card>

      <div className="grid gap-4">
        {filtered.length ? (
          filtered.map((item) => (
            <Link key={item.id} to={`/negotiation/${item.id}`} className="block">
              <Card className="transition hover:border-[var(--nb-gold)]/30">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-display text-3xl text-[var(--nb-text)]">{item.title}</p>
                    <p className="mt-2 text-sm text-[var(--nb-muted)]">
                      {titleCase(item.type)} · {item.counterparty?.name || 'Unknown'} · {formatDate(item.updatedAt)}
                    </p>
                    <p className="mt-3 text-sm text-[var(--nb-muted)]">{item.outcome || 'Outcome not logged yet.'}</p>
                  </div>
                  <div className="space-y-3 text-right">
                    <p className="nb-label">Satisfaction</p>
                    <SatisfactionStars value={Number(item.outcomeSatisfaction) || 0} />
                  </div>
                </div>
              </Card>
            </Link>
          ))
        ) : (
          <Card>
            <p className="text-sm text-[var(--nb-muted)]">No negotiations match the current filters.</p>
          </Card>
        )}
      </div>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { LoadingPulse } from '../components/ui/LoadingPulse'
import { useBrainStore } from '../hooks/useBrainStore'
import { useClaudeAPI } from '../hooks/useClaudeAPI'
import { formatDate, getJournalMonthlySummaryFallback, JOURNAL_TYPES, titleCase } from '../utils/helpers'

const initialDraft = {
  negotiationId: '',
  type: 'reflection',
  content: '',
}

export function Journal() {
  const { journal, negotiations, addJournalEntry } = useBrainStore()
  const { generateJournalInsights, generateMonthlyJournalSummary, isLoading } = useClaudeAPI()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(initialDraft)
  const [query, setQuery] = useState('')
  const [linkFilter, setLinkFilter] = useState('all')
  const [monthlySummary, setMonthlySummary] = useState('')
  const monthlySummaryDisplay = monthlySummary || getJournalMonthlySummaryFallback(journal)

  const filteredEntries = useMemo(() => {
    return journal.filter((entry) => {
      const linked = negotiations.find((item) => item.id === entry.negotiationId)
      const haystack = `${entry.content} ${entry.aiInsights} ${linked?.title || ''}`.toLowerCase()
      const matchesQuery = haystack.includes(query.toLowerCase())
      const matchesLink = linkFilter === 'all' ? true : entry.negotiationId === linkFilter
      return matchesQuery && matchesLink
    })
  }, [journal, linkFilter, negotiations, query])

  async function handleCreateEntry() {
    const aiInsights = await generateJournalInsights(draft)
    addJournalEntry({
      ...draft,
      negotiationId: draft.negotiationId || null,
      aiInsights,
    })
    setDraft(initialDraft)
    setOpen(false)
  }

  async function handleMonthlySummary() {
    const entries = journal.filter((entry) => {
      const date = new Date(entry.date)
      const now = new Date()
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    })
    const summary = await generateMonthlyJournalSummary(entries)
    setMonthlySummary(summary)
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Negotiation Journal</p>
            <h2 className="mt-3 font-display text-5xl text-[var(--nb-text)]">Journal</h2>
          </div>
          <Button onClick={() => setOpen(true)}>New Entry</Button>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <p className="nb-label">Monthly Reflection</p>
          <Button variant="secondary" size="sm" onClick={handleMonthlySummary} disabled={!journal.length || isLoading}>
            Refresh Summary
          </Button>
        </div>
        <p className="mt-4 text-sm leading-8 text-[var(--nb-muted)]">{monthlySummaryDisplay}</p>
      </Card>

      <Card>
        <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
          <input className="nb-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by keyword" />
          <select className="nb-select" value={linkFilter} onChange={(event) => setLinkFilter(event.target.value)}>
            <option value="all">All linked negotiations</option>
            {negotiations.map((negotiation) => (
              <option key={negotiation.id} value={negotiation.id}>
                {negotiation.title}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <div className="space-y-4">
        {filteredEntries.length ? (
          filteredEntries.map((entry) => {
            const linked = negotiations.find((item) => item.id === entry.negotiationId)
            return (
              <Card key={entry.id}>
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="font-display text-3xl text-[var(--nb-text)]">{titleCase(entry.type)}</p>
                    <p className="mt-2 text-sm text-[var(--nb-muted)]">
                      {formatDate(entry.date)} {linked ? `· ${linked.title}` : ''}
                    </p>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[var(--nb-text)]">{entry.content}</p>
                <div className="mt-5 rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="nb-label">AI Insight</p>
                  <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">{entry.aiInsights || 'No AI insight generated.'}</p>
                </div>
              </Card>
            )
          })
        ) : (
          <Card>
            <p className="text-sm text-[var(--nb-muted)]">No journal entries match the current filters.</p>
          </Card>
        )}
      </div>

      <Modal
        open={open}
        title="New Journal Entry"
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateEntry} disabled={!draft.content.trim() || isLoading}>
              Save Entry
            </Button>
          </>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="nb-label">Type</span>
            <select
              className="nb-select"
              value={draft.type}
              onChange={(event) => setDraft((previous) => ({ ...previous, type: event.target.value }))}
            >
              {JOURNAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {titleCase(type)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="nb-label">Link Negotiation</span>
            <select
              className="nb-select"
              value={draft.negotiationId}
              onChange={(event) => setDraft((previous) => ({ ...previous, negotiationId: event.target.value }))}
            >
              <option value="">Standalone reflection</option>
              {negotiations.map((negotiation) => (
                <option key={negotiation.id} value={negotiation.id}>
                  {negotiation.title}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2 md:col-span-2">
            <span className="nb-label">Content</span>
            <textarea
              className="nb-textarea min-h-44"
              value={draft.content}
              onChange={(event) => setDraft((previous) => ({ ...previous, content: event.target.value }))}
            />
          </label>
        </div>
        {isLoading ? <div className="mt-4"><LoadingPulse label="Extracting pattern..." /></div> : null}
      </Modal>
    </div>
  )
}

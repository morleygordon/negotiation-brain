import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { GoldDivider } from '../components/ui/GoldDivider'
import { LoadingPulse } from '../components/ui/LoadingPulse'
import { PowerBalanceIndicator } from '../components/ui/PowerBalanceIndicator'
import { useBrainStore } from '../hooks/useBrainStore'
import { useNegotiations } from '../hooks/useNegotiations'
import { useCounterparties } from '../hooks/useCounterparties'
import { useClaudeAPI } from '../hooks/useClaudeAPI'
import {
  buildStrategySnapshot,
  formatDate,
  getRelationshipHealth,
  getStatusTone,
  titleCase,
} from '../utils/helpers'

const tabs = ['strategy', 'coaching', 'intel', 'prep', 'debrief']

export function NegotiationDetail() {
  const { id } = useParams()
  const { getNegotiationById, updateNegotiation, addRealtimeLog } = useNegotiations()
  const { addJournalEntry } = useBrainStore()
  const { getCounterpartyById, updateCounterparty } = useCounterparties()
  const { generateRealtime, decodeCounterparty, generateDebrief, generateCounterpartyIntel, generatePrep, isLoading, error } =
    useClaudeAPI()
  const negotiation = getNegotiationById(id)
  const [activeTab, setActiveTab] = useState('strategy')
  const [liveEntry, setLiveEntry] = useState('')
  const [decoderInput, setDecoderInput] = useState('')
  const [decoderOutput, setDecoderOutput] = useState('')
  const [debriefOutput, setDebriefOutput] = useState('')
  const [intelOutput, setIntelOutput] = useState(negotiation?.aiCounterpartyIntel || '')
  const [prepOutput, setPrepOutput] = useState(negotiation?.aiPrep || '')

  const counterparty = useMemo(
    () => getCounterpartyById(negotiation?.counterparty?.profileId),
    [getCounterpartyById, negotiation?.counterparty?.profileId],
  )

  if (!negotiation) {
    return (
      <Card>
        <p className="font-display text-4xl text-[var(--nb-text)]">Negotiation not found.</p>
      </Card>
    )
  }

  const strategySections = buildStrategySnapshot(negotiation)
  const relationshipHealth = counterparty ? getRelationshipHealth(counterparty, [negotiation]) : null
  const isClosed = ['won', 'lost', 'partial', 'abandoned'].includes(negotiation.status)

  async function handleRealtimeSubmit() {
    const response = await generateRealtime(negotiation, liveEntry)
    addRealtimeLog(negotiation.id, liveEntry, response)
    setLiveEntry('')
  }

  async function handleDecode() {
    const response = await decodeCounterparty(negotiation, decoderInput)
    setDecoderOutput(response)
  }

  async function handleDebrief() {
    const response = await generateDebrief(negotiation)
    setDebriefOutput(response)
    updateNegotiation(negotiation.id, { aiDebrief: response })
  }

  async function handleIntelRefresh() {
    const response = await generateCounterpartyIntel(negotiation, counterparty)
    setIntelOutput(response)
    updateNegotiation(negotiation.id, { aiCounterpartyIntel: response })
    if (counterparty) {
      updateCounterparty(counterparty.id, { aiRelationshipBrief: response })
    }
  }

  async function handlePrepRefresh() {
    const response = await generatePrep(negotiation, counterparty)
    setPrepOutput(response)
    updateNegotiation(negotiation.id, { aiPrep: response })
  }

  function handleAddJournalPrompt() {
    addJournalEntry({
      negotiationId: negotiation.id,
      type: 'post_negotiation',
      content: `Debrief prompt for ${negotiation.title}\n\nOutcome: ${negotiation.outcome || 'Not logged'}\n\nCounterfactual notes:\n${debriefOutput || negotiation.aiDebrief || 'Pending.'}`,
      aiInsights: 'Added from negotiation debrief.',
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Negotiation War Room</p>
            <h2 className="font-display text-5xl text-[var(--nb-text)]">{negotiation.title}</h2>
            <p className="text-base text-[var(--nb-muted)]">
              {negotiation.counterparty?.name || 'Unknown'} · {titleCase(negotiation.type)}
            </p>
          </div>

          <div className="space-y-4 xl:w-[360px]">
            <div className="flex flex-wrap gap-3">
              <Badge className={getStatusTone(negotiation.status)}>{negotiation.status}</Badge>
              <Badge className="bg-white/[0.06] text-[var(--nb-text)]">{negotiation.selectedPersona}</Badge>
            </div>
            <PowerBalanceIndicator powerBalance={negotiation.powerBalance} />
            <div className="grid grid-cols-2 gap-3 text-sm text-[var(--nb-muted)]">
              <div className="rounded-[20px] border border-white/6 bg-black/20 p-4">
                <p className="nb-label">Target</p>
                <p className="mt-2 text-[var(--nb-text)]">{negotiation.myTarget}</p>
              </div>
              <div className="rounded-[20px] border border-white/6 bg-black/20 p-4">
                <p className="nb-label">Walkaway</p>
                <p className="mt-2 text-[var(--nb-text)]">{negotiation.myWalkaway}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-3">
        {tabs.map((tab) => (
          <Button key={tab} variant={tab === activeTab ? 'primary' : 'secondary'} size="sm" onClick={() => setActiveTab(tab)}>
            {titleCase(tab)}
          </Button>
        ))}
      </div>

      {activeTab === 'strategy' ? (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            {strategySections.map((section) => (
              <Card key={section.title}>
                <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">{section.title}</p>
                <div className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[var(--nb-text)]">{section.body}</div>
              </Card>
            ))}
          </div>

          <div className="space-y-6">
            <Card>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Situation Context</p>
              <p className="mt-4 text-sm leading-8 text-[var(--nb-muted)]">{negotiation.context}</p>
            </Card>
            <Card>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">BATNA</p>
              <p className="mt-4 text-sm leading-8 text-[var(--nb-text)]">{negotiation.myBATNA}</p>
              <GoldDivider label="Likely Counter" />
              <p className="mt-4 text-sm leading-8 text-[var(--nb-muted)]">{negotiation.theirLikelyBATNA}</p>
            </Card>
            <Card>
              <Link to={`/prep/${negotiation.id}`} className="font-display text-3xl text-[var(--nb-gold)]">
                Enter Prep Room
              </Link>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
                Run the focused, pre-negotiation ritual for this specific deal.
              </p>
            </Card>
          </div>
        </div>
      ) : null}

      {activeTab === 'coaching' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Real-Time Coaching</p>
            <textarea
              value={liveEntry}
              onChange={(event) => setLiveEntry(event.target.value)}
              className="nb-textarea min-h-48"
              placeholder="What just happened? What did they say?"
            />
            {isLoading ? <LoadingPulse label="Reading the room..." /> : null}
            <Button onClick={handleRealtimeSubmit} disabled={!liveEntry.trim() || isLoading}>
              Coach My Next Move
            </Button>
          </Card>

          <Card>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Negotiation Log</p>
            <div className="mt-5 space-y-4">
              {negotiation.negotiations_log?.length ? (
                negotiation.negotiations_log
                  .slice()
                  .reverse()
                  .map((item) => (
                    <div key={item.timestamp} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-[var(--nb-muted)]">{formatDate(item.timestamp)}</p>
                      <p className="mt-3 text-sm leading-7 text-[var(--nb-text)]">{item.entry}</p>
                      <GoldDivider label="Response" />
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--nb-muted)]">{item.aiResponse}</p>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-[var(--nb-muted)]">No live coaching entries yet.</p>
              )}
            </div>
          </Card>
        </div>
      ) : null}

      {activeTab === 'intel' ? (
        <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <Card className="space-y-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Counterparty Intel</p>
            <p className="font-display text-3xl text-[var(--nb-text)]">{negotiation.counterparty?.name || 'Unknown'}</p>
            <p className="text-sm leading-7 text-[var(--nb-muted)]">
              {counterparty?.notes || 'No detailed CRM notes yet. Log patterns after the negotiation to deepen this profile.'}
            </p>
            {counterparty ? (
              <>
                <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="nb-label">Relationship health</p>
                  <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{relationshipHealth}</p>
                </div>
                <div className="space-y-3 text-sm text-[var(--nb-muted)]">
                  <p>
                    <span className="text-[var(--nb-text)]">What works:</span> {counterparty.whatWorked || 'Not enough logged history yet.'}
                  </p>
                  <p>
                    <span className="text-[var(--nb-text)]">What to avoid:</span> {counterparty.whatFailed || 'No failure patterns logged yet.'}
                  </p>
                </div>
              </>
            ) : null}
            <Button variant="secondary" size="sm" onClick={handleIntelRefresh} disabled={isLoading}>
              Refresh AI Intel
            </Button>
          </Card>

          <Card className="space-y-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Emotional State Decoder</p>
            <textarea
              value={decoderInput}
              onChange={(event) => setDecoderInput(event.target.value)}
              className="nb-textarea min-h-40"
              placeholder="Paste something they said to decode what is beneath the surface."
            />
            <Button onClick={handleDecode} disabled={!decoderInput.trim() || isLoading}>
              Decode Meaning
            </Button>
            {isLoading ? <LoadingPulse label="Decoding intent..." /> : null}
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4 whitespace-pre-wrap text-sm leading-7 text-[var(--nb-muted)]">
              {decoderOutput ||
                'Use this panel to decode surface language into the underlying need, emotion, and leverage signal.'}
            </div>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4 whitespace-pre-wrap text-sm leading-7 text-[var(--nb-muted)]">
              {intelOutput ||
                negotiation.aiCounterpartyIntel ||
                'Generate an AI relationship/intel brief to surface likely psychology, hidden needs, and the shadow negotiation layer.'}
            </div>
            {error ? <div className="rounded-[22px] border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-100">{error}</div> : null}
          </Card>
        </div>
      ) : null}

      {activeTab === 'prep' ? (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <Card className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">30-Minute Ritual</p>
              <Button variant="secondary" size="sm" onClick={handlePrepRefresh} disabled={isLoading}>
                Refresh Prep
              </Button>
            </div>
            <div className="space-y-4">
              {[
                ['Three goals', `${negotiation.myGoal}\nTarget: ${negotiation.myTarget}\nWalkaway: ${negotiation.myWalkaway}`],
                ['Opening line', negotiation.aiScript || 'Lead with a confident framing statement and a calibrated question.'],
                ['Watch for', 'Tone shift, timeline pressure, new stakeholders, and any refusal to specify constraints.'],
                ['Your power', `Your leverage is rooted in ${negotiation.myBATNA}. Do not let urgency speak louder than alternatives.`],
                ['Mindset set', `Enter as ${negotiation.selectedPersona}. Carry ${negotiation.moodOnEntry} energy with discipline, not leakage.`],
                ['What has worked before', counterparty?.whatWorked || 'No prior pattern stored yet. Start with diagnosis, not argument.'],
                ['Confidence calibration', `Need level ${negotiation.needLevel}/5, energy ${negotiation.energyLevel}/5. Slow yourself down if urgency is rising.`],
              ].map(([label, body]) => (
                <div key={label} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="nb-label">{label}</p>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--nb-text)]">{body}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Standalone Focus Mode</p>
            <p className="text-sm leading-7 text-[var(--nb-muted)]">
              Open the standalone prep sequence to walk through the final mental setup before the live conversation begins.
            </p>
            {isLoading ? <LoadingPulse label="Sharpening prep ritual..." /> : null}
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4 whitespace-pre-wrap text-sm leading-7 text-[var(--nb-muted)]">
              {prepOutput || negotiation.aiPrep || 'Generate an AI prep ritual for a more tailored opening line, watch list, and confidence calibration.'}
            </div>
            <Button as={Link} to={`/prep/${negotiation.id}`} className="w-full">
              Open Full Prep Room
            </Button>
          </Card>
        </div>
      ) : null}

      {activeTab === 'debrief' ? (
        <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <Card className="space-y-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Post-Negotiation Debrief</p>
            <label className="space-y-2">
              <span className="nb-label">Status</span>
              <select
                className="nb-select"
                value={negotiation.status}
                onChange={(event) => updateNegotiation(negotiation.id, { status: event.target.value })}
              >
                {['preparing', 'active', 'paused', 'won', 'lost', 'partial', 'abandoned'].map((status) => (
                  <option key={status} value={status}>
                    {titleCase(status)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="nb-label">Outcome</span>
              <textarea
                className="nb-textarea"
                value={negotiation.outcome}
                onChange={(event) => updateNegotiation(negotiation.id, { outcome: event.target.value })}
              />
            </label>
            <label className="space-y-2">
              <span className="nb-label">Satisfaction ({negotiation.outcomeSatisfaction || 0}/10)</span>
              <input
                className="w-full accent-[var(--nb-gold)]"
                type="range"
                min="1"
                max="10"
                value={negotiation.outcomeSatisfaction || 1}
                onChange={(event) =>
                  updateNegotiation(negotiation.id, { outcomeSatisfaction: Number(event.target.value) })
                }
              />
            </label>
            <label className="space-y-2">
              <span className="nb-label">Lessons Learned</span>
              <textarea
                className="nb-textarea min-h-40"
                value={negotiation.lessonsLearned}
                onChange={(event) => updateNegotiation(negotiation.id, { lessonsLearned: event.target.value })}
              />
            </label>
            <Button onClick={handleDebrief} disabled={isLoading || !isClosed}>
              Run Counterfactual Analysis
            </Button>
            {!isClosed ? (
              <p className="text-sm text-[var(--nb-muted)]">Set the negotiation to a closed status before running the full debrief.</p>
            ) : null}
            {error ? <div className="rounded-[22px] border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-100">{error}</div> : null}
          </Card>

          <Card>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Counterfactual Output</p>
            {isLoading ? <LoadingPulse label="Running counterfactuals..." /> : null}
            <div className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[var(--nb-muted)]">
              {debriefOutput || negotiation.aiDebrief || 'Close the deal status, then generate a debrief to capture what was left on the table and what to do differently next time.'}
            </div>
            <GoldDivider label="Journal" />
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[var(--nb-muted)]">
              <p>
                After the debrief, capture the pattern in <Link to="/journal" className="text-[var(--nb-gold)]">Journal</Link> while the details are fresh.
              </p>
              <Button variant="secondary" size="sm" onClick={handleAddJournalPrompt}>
                Add Journal Prompt
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  )
}

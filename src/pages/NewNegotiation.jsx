import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { LoadingPulse } from '../components/ui/LoadingPulse'
import { GoldDivider } from '../components/ui/GoldDivider'
import { useNegotiations } from '../hooks/useNegotiations'
import { useCounterparties } from '../hooks/useCounterparties'
import { useClaudeAPI } from '../hooks/useClaudeAPI'
import { featuredPersonas } from '../utils/negotiatorPersonas'
import { MOOD_OPTIONS, NEGOTIATION_TYPES, POWER_BALANCE_OPTIONS, titleCase } from '../utils/helpers'

const steps = ['The Situation', 'Your Position', 'Their Position', 'Choose Your Advisor', 'Generate Strategy']

const initialForm = {
  title: '',
  type: 'salary',
  context: '',
  counterpartyName: '',
  counterpartyOrganization: '',
  linkedCounterpartyId: '',
  myGoal: '',
  myTarget: '',
  myWalkaway: '',
  myBATNA: '',
  needLevel: 3,
  moodOnEntry: 'calm',
  energyLevel: 3,
  theirLikelyGoal: '',
  theirLikelyBATNA: '',
  powerBalance: 'roughly_equal',
  counterpartyConstraints: '',
  selectedPersonaId: 'full-council',
  upcomingDate: '',
  tags: '',
}

export function NewNegotiation() {
  const navigate = useNavigate()
  const { createNegotiation, saveStrategy } = useNegotiations()
  const { counterparties, upsertCounterparty } = useCounterparties()
  const { generateStrategy, isLoading } = useClaudeAPI()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(initialForm)
  const [counterpartyMode, setCounterpartyMode] = useState('new')

  const selectedPersona = useMemo(
    () => featuredPersonas.find((item) => item.id === form.selectedPersonaId) ?? featuredPersonas.at(-1),
    [form.selectedPersonaId],
  )

  const canContinue = useMemo(() => {
    if (step === 0) return Boolean(form.title && form.context && (form.counterpartyName || form.linkedCounterpartyId))
    if (step === 1) return Boolean(form.myGoal && form.myTarget && form.myWalkaway && form.myBATNA)
    if (step === 2) return Boolean(form.theirLikelyGoal && form.theirLikelyBATNA)
    return true
  }, [form, step])

  async function handleGenerateStrategy() {
    const linked = counterparties.find((item) => item.id === form.linkedCounterpartyId)
    const counterpartyRecord =
      counterpartyMode === 'existing' && linked
        ? linked
        : upsertCounterparty({
            name: form.counterpartyName,
            organization: form.counterpartyOrganization,
            constraints: form.counterpartyConstraints,
            relationship: 'unknown',
          })

    const negotiation = createNegotiation({
      title: form.title,
      type: form.type,
      context: form.context,
      myGoal: form.myGoal,
      myTarget: form.myTarget,
      myWalkaway: form.myWalkaway,
      myBATNA: form.myBATNA,
      theirLikelyGoal: form.theirLikelyGoal,
      theirLikelyBATNA: form.theirLikelyBATNA,
      powerBalance: form.powerBalance,
      selectedPersona: selectedPersona.name,
      moodOnEntry: form.moodOnEntry,
      energyLevel: form.energyLevel,
      needLevel: form.needLevel,
      upcomingDate: form.upcomingDate,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .concat(form.upcomingDate ? [`date:${form.upcomingDate}`] : []),
      counterparty: {
        name: counterpartyRecord?.name || form.counterpartyName,
        organization: counterpartyRecord?.organization || form.counterpartyOrganization,
        profileId: counterpartyRecord?.id ?? null,
      },
    })

    const strategy = await generateStrategy(negotiation)
    saveStrategy(negotiation.id, strategy)
    navigate(`/negotiation/${negotiation.id}`)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">War Plan Builder</p>
            <h2 className="font-display text-4xl text-[var(--nb-text)]">New Negotiation</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {steps.map((item, index) => (
              <div
                key={item}
                className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] ${
                  index === step ? 'bg-[var(--nb-gold)] text-black' : 'bg-white/5 text-[var(--nb-muted)]'
                }`}
              >
                {index + 1}. {item}
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="space-y-8">
        {step === 0 ? (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Step 1</p>
              <h3 className="font-display text-4xl text-[var(--nb-text)]">The Situation</h3>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">Title</span>
                <input
                  className="nb-input"
                  value={form.title}
                  onChange={(event) => setForm((previous) => ({ ...previous, title: event.target.value }))}
                  placeholder="Series A compensation reset"
                />
              </label>

              <label className="space-y-2">
                <span className="nb-label">Negotiation Type</span>
                <select
                  className="nb-select"
                  value={form.type}
                  onChange={(event) => setForm((previous) => ({ ...previous, type: event.target.value }))}
                >
                  {NEGOTIATION_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {titleCase(item)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="nb-label">Upcoming Date</span>
                <input
                  className="nb-input"
                  type="date"
                  value={form.upcomingDate}
                  onChange={(event) => setForm((previous) => ({ ...previous, upcomingDate: event.target.value }))}
                />
              </label>

              <div className="space-y-3">
                <span className="nb-label">Counterparty</span>
                <div className="flex gap-2">
                  <Button
                    variant={counterpartyMode === 'new' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setCounterpartyMode('new')}
                  >
                    Create New
                  </Button>
                  <Button
                    variant={counterpartyMode === 'existing' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setCounterpartyMode('existing')}
                  >
                    Link Existing
                  </Button>
                </div>
              </div>

              {counterpartyMode === 'existing' ? (
                <label className="space-y-2 md:col-span-2">
                  <span className="nb-label">Existing CRM Record</span>
                  <select
                    className="nb-select"
                    value={form.linkedCounterpartyId}
                    onChange={(event) => setForm((previous) => ({ ...previous, linkedCounterpartyId: event.target.value }))}
                  >
                    <option value="">Select counterparty</option>
                    {counterparties.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} {item.organization ? `· ${item.organization}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  <label className="space-y-2">
                    <span className="nb-label">Counterparty Name</span>
                    <input
                      className="nb-input"
                      value={form.counterpartyName}
                      onChange={(event) => setForm((previous) => ({ ...previous, counterpartyName: event.target.value }))}
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="nb-label">Organization</span>
                    <input
                      className="nb-input"
                      value={form.counterpartyOrganization}
                      onChange={(event) =>
                        setForm((previous) => ({ ...previous, counterpartyOrganization: event.target.value }))
                      }
                    />
                  </label>
                </>
              )}

              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">Full Context</span>
                <textarea
                  className="nb-textarea min-h-44"
                  value={form.context}
                  onChange={(event) => setForm((previous) => ({ ...previous, context: event.target.value }))}
                  placeholder="Describe the full situation, relationship history, stakes, and any hidden tensions."
                />
              </label>
              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">Tags</span>
                <input
                  className="nb-input"
                  value={form.tags}
                  onChange={(event) => setForm((previous) => ({ ...previous, tags: event.target.value }))}
                  placeholder="urgent, compensation, renewal"
                />
              </label>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Step 2</p>
              <h3 className="font-display text-4xl text-[var(--nb-text)]">Your Position</h3>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">What do you want?</span>
                <textarea
                  className="nb-textarea"
                  value={form.myGoal}
                  onChange={(event) => setForm((previous) => ({ ...previous, myGoal: event.target.value }))}
                />
              </label>
              <label className="space-y-2">
                <span className="nb-label">Target Outcome</span>
                <input
                  className="nb-input"
                  value={form.myTarget}
                  onChange={(event) => setForm((previous) => ({ ...previous, myTarget: event.target.value }))}
                />
              </label>
              <label className="space-y-2">
                <span className="nb-label">Walkaway Point</span>
                <input
                  className="nb-input"
                  value={form.myWalkaway}
                  onChange={(event) => setForm((previous) => ({ ...previous, myWalkaway: event.target.value }))}
                />
              </label>
              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">BATNA</span>
                <textarea
                  className="nb-textarea"
                  value={form.myBATNA}
                  onChange={(event) => setForm((previous) => ({ ...previous, myBATNA: event.target.value }))}
                />
              </label>
              <label className="space-y-2">
                <span className="nb-label">Need Level ({form.needLevel}/5)</span>
                <input
                  className="w-full accent-[var(--nb-gold)]"
                  type="range"
                  min="1"
                  max="5"
                  value={form.needLevel}
                  onChange={(event) => setForm((previous) => ({ ...previous, needLevel: Number(event.target.value) }))}
                />
              </label>
              <label className="space-y-2">
                <span className="nb-label">Energy Level ({form.energyLevel}/5)</span>
                <input
                  className="w-full accent-[var(--nb-gold)]"
                  type="range"
                  min="1"
                  max="5"
                  value={form.energyLevel}
                  onChange={(event) => setForm((previous) => ({ ...previous, energyLevel: Number(event.target.value) }))}
                />
              </label>
              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">Mood</span>
                <select
                  className="nb-select"
                  value={form.moodOnEntry}
                  onChange={(event) => setForm((previous) => ({ ...previous, moodOnEntry: event.target.value }))}
                >
                  {MOOD_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {titleCase(item)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Step 3</p>
              <h3 className="font-display text-4xl text-[var(--nb-text)]">Their Position</h3>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">What do they likely want?</span>
                <textarea
                  className="nb-textarea"
                  value={form.theirLikelyGoal}
                  onChange={(event) => setForm((previous) => ({ ...previous, theirLikelyGoal: event.target.value }))}
                />
              </label>
              <label className="space-y-2 md:col-span-2">
                <span className="nb-label">Their likely BATNA</span>
                <textarea
                  className="nb-textarea"
                  value={form.theirLikelyBATNA}
                  onChange={(event) => setForm((previous) => ({ ...previous, theirLikelyBATNA: event.target.value }))}
                />
              </label>
              <label className="space-y-2">
                <span className="nb-label">Power Balance</span>
                <select
                  className="nb-select"
                  value={form.powerBalance}
                  onChange={(event) => setForm((previous) => ({ ...previous, powerBalance: event.target.value }))}
                >
                  {POWER_BALANCE_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {titleCase(item)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                <span className="nb-label">Pressure Points / Constraints</span>
                <textarea
                  className="nb-textarea"
                  value={form.counterpartyConstraints}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, counterpartyConstraints: event.target.value }))
                  }
                />
              </label>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Step 4</p>
              <h3 className="font-display text-4xl text-[var(--nb-text)]">Choose Your Advisor</h3>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {featuredPersonas.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setForm((previous) => ({ ...previous, selectedPersonaId: persona.id }))}
                  className={`rounded-[24px] border p-5 text-left transition ${
                    form.selectedPersonaId === persona.id
                      ? 'border-[var(--nb-gold)] bg-[var(--nb-gold)]/8'
                        : 'border-white/[0.08] bg-white/[0.04] hover:border-white/[0.18]'
                  }`}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] font-display text-2xl text-[var(--nb-gold)]">
                    {persona.name.charAt(0)}
                  </div>
                  <p className="font-display text-2xl text-[var(--nb-text)]">{persona.name}</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--nb-muted)]">{persona.style}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[var(--nb-gold)]">{persona.bestFor[0]}</p>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Step 5</p>
              <h3 className="font-display text-4xl text-[var(--nb-text)]">Generate Strategy</h3>
            </div>

            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
              <div className="space-y-4 rounded-[24px] border border-white/6 bg-black/20 p-5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--nb-muted)]">Selected Advisor</p>
                <p className="font-display text-3xl text-[var(--nb-gold)]">{selectedPersona.name}</p>
                <p className="text-sm leading-7 text-[var(--nb-muted)]">{selectedPersona.corePhilosophy}</p>
                <GoldDivider label="Ready" />
                <div className="space-y-2 text-sm text-[var(--nb-muted)]">
                  <p>Goal: {form.myGoal}</p>
                  <p>Target: {form.myTarget}</p>
                  <p>Walkaway: {form.myWalkaway}</p>
                </div>
              </div>

              <div className="space-y-4">
                {isLoading ? (
                  <LoadingPulse />
                ) : (
                  <Card className="bg-white/[0.03]">
                    <p className="text-sm leading-7 text-[var(--nb-muted)]">
                      Build a complete war plan including leverage analysis, opening language, ranked questions, landmines, a historical parallel, and a devil&apos;s advocate section.
                    </p>
                  </Card>
                )}
                <Button className="w-full" onClick={handleGenerateStrategy} disabled={isLoading}>
                  Build My War Plan
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex justify-between gap-3 border-t border-white/6 pt-4">
          <Button variant="ghost" onClick={() => setStep((previous) => Math.max(previous - 1, 0))} disabled={step === 0 || isLoading}>
            Back
          </Button>
          {step < steps.length - 1 ? (
            <Button onClick={() => setStep((previous) => previous + 1)} disabled={!canContinue || isLoading}>
              Continue
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  )
}

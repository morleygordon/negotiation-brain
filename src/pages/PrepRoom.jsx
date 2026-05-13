import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useNegotiations } from '../hooks/useNegotiations'

const sequence = [
  'Review',
  'Intelligence',
  'Your Opening Line',
  'Watch For',
  'Your Power',
  'Mindset Set',
  'The Persona',
  'Go',
]

export function PrepRoom() {
  const { id } = useParams()
  const { getNegotiationById } = useNegotiations()
  const negotiation = getNegotiationById(id)
  const [step, setStep] = useState(0)

  const content = useMemo(() => {
    if (!negotiation) return []

    return [
      {
        title: 'Review',
        body: `Goal: ${negotiation.myGoal}\nTarget: ${negotiation.myTarget}\nWalkaway: ${negotiation.myWalkaway}\nBATNA: ${negotiation.myBATNA}`,
      },
      {
        title: 'Intelligence',
        body: `Counterparty: ${negotiation.counterparty?.name}\nLikely goal: ${negotiation.theirLikelyGoal}\nLikely BATNA: ${negotiation.theirLikelyBATNA}`,
      },
      {
        title: 'Your Opening Line',
        body: negotiation.aiScript || 'I want to make this work if we can structure it the right way.',
      },
      {
        title: 'Watch For',
        body: 'Watch their first reaction to your anchor, whether they reference constraints, and whether anyone new suddenly appears in the decision chain.',
      },
      {
        title: 'Your Power',
        body: `Your leverage rests in ${negotiation.myBATNA}. Need is not power. Options are power.`,
      },
      {
        title: 'Mindset Set',
        body: `Carry ${negotiation.moodOnEntry} energy with deliberate pace. Your job is not to impress. Your job is to diagnose and price reality.`,
      },
      {
        title: 'The Persona',
        body: `You are channeling ${negotiation.selectedPersona}. Keep the posture, not the costume.`,
      },
      {
        title: 'Go',
        body: 'You are ready. Say less. Ask better. Hold longer.',
      },
    ]
  }, [negotiation])

  if (!negotiation) {
    return (
      <Card>
        <p className="font-display text-4xl text-[var(--nb-text)]">Prep room unavailable.</p>
      </Card>
    )
  }

  const current = content[step]

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card className="min-h-[72vh] p-8 md:p-12">
        <p className="text-center text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Prep Room</p>
        <h2 className="mt-6 text-center font-display text-6xl text-[var(--nb-text)] md:text-7xl">{current.title}</h2>
        <p className="mx-auto mt-10 max-w-3xl whitespace-pre-wrap text-center text-lg leading-10 text-[var(--nb-text)]">
          {current.body}
        </p>
        <div className="mt-16 flex items-center justify-between gap-4">
          <p className="text-sm text-[var(--nb-muted)]">
            Step {step + 1} of {sequence.length}
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep((previous) => Math.max(previous - 1, 0))} disabled={step === 0}>
              Back
            </Button>
            <Button onClick={() => setStep((previous) => Math.min(previous + 1, sequence.length - 1))}>
              {step === sequence.length - 1 ? 'Hold the line' : 'Ready'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

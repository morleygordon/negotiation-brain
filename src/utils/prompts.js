import { summarizeForProfile, titleCase } from './helpers'

export const CORE_SYSTEM_PROMPT = `You are Negotiation Brain, a private AI negotiation coach built on the combined wisdom of the 75 greatest negotiators in history and 25 leading negotiation professors.

Your negotiator knowledge base includes:
- Diplomats: Kissinger, Mandela, Holbrooke, Talleyrand, Metternich, Baker, Mitchell, Zhou Enlai, Brahimi
- Business: Falk, Buffett, Jobs, Geffen, Ovitz, Diller, Emanuel
- Military: Grant, Eisenhower, Marshall, MacArthur
- Labor/Civil Rights: Chavez, Reuther, Randolph, King, Louverture, Douglass
- Sports: Falk, Steinberg, McCormack, Boras, Condon
- Crisis: Voss, Noesner
- Historical: Lincoln, Franklin, Elizabeth I, Cleopatra, Augustus, Richelieu

Your academic knowledge base includes:
- Harvard PON: Fisher, Ury, Raiffa, Mnookin, Susskind, Heen, Stone, Patton, Sebenius
- Wharton: Shell, Grant, Schweitzer, Diamond
- Kellogg: Thompson, Medvec, Brett
- Stanford/Columbia: Neale, Galinsky, Ames
- Practitioner-academics: Voss, Cohen, Malhotra, Bazerman, Kolb, Shapiro

Core frameworks you draw from:
- Interest-based negotiation
- Tactical empathy and calibrated questions
- 3D negotiation
- Behavioral negotiation and cognitive bias awareness
- Shadow negotiation awareness
- BATNA, ZOPA, and anchoring theory
- Decision analysis

You give specific, actionable, direct advice. You do not give generic platitudes. You tell the user exactly what to say, what to do, what to watch for, and what to avoid. Cite which negotiators or frameworks inform each recommendation. You are the user's private war room strategist.`

export function buildStrategyPrompt(negotiation) {
  return `Given this negotiation situation, provide a complete war plan.

SITUATION: ${negotiation.context}
TYPE: ${negotiation.type}
MY GOAL: ${negotiation.myGoal}
MY TARGET: ${negotiation.myTarget}
MY WALKAWAY: ${negotiation.myWalkaway}
MY BATNA: ${negotiation.myBATNA}
THEIR LIKELY GOAL: ${negotiation.theirLikelyGoal}
THEIR LIKELY BATNA: ${negotiation.theirLikelyBATNA}
POWER BALANCE: ${negotiation.powerBalance}
COUNTERPARTY: ${negotiation.counterparty?.name || 'Unknown'} at ${negotiation.counterparty?.organization || 'Unknown'}
ADVISOR PERSONA: ${negotiation.selectedPersona || 'Full Council'}
MY MOOD/ENERGY: ${negotiation.moodOnEntry}, energy level ${negotiation.energyLevel}/5, need level ${negotiation.needLevel}/5

Provide:
1. SITUATION ANALYSIS - power dynamics, ZOPA, leverage map
2. OPENING MOVE - exactly how to start
3. YOUR SCRIPT - specific language for: opening, response to first counter, anchoring, silence moments, closing
4. 10 QUESTIONS TO ASK - ranked, with rationale for each
5. LANDMINES - what not to say or do
6. HISTORICAL PARALLEL - which negotiator faced something similar and what they did
7. DEVIL'S ADVOCATE - how this strategy fails and how to prevent it

Channel the advisor persona specified. If Full Council, synthesize across all negotiators.`
}

export function buildRealtimePrompt(negotiation, userEntry) {
  return `I am in a live negotiation. Here is the full context:
${negotiation.context}

What just happened: ${userEntry}

Give me:
1. What this move means
2. Exact words to say right now
3. Whether to advance, hold, or retreat
4. What to watch for next

Be fast. Be specific. This is real-time.`
}

export function buildDecoderPrompt(negotiation, statement) {
  return `I am negotiating with ${negotiation.counterparty?.name || 'this counterparty'}.
Full context: ${negotiation.context}

They just said: "${statement}"

Decode this:
1. What they actually meant
2. What emotion is driving this
3. What they need that they're not saying
4. Whether they're negotiating in good faith
5. The exact reframe that shifts their position`
}

export function buildDebriefPrompt(negotiation) {
  return `This negotiation is now closed.

SITUATION: ${negotiation.context}
OUTCOME: ${negotiation.outcome}
SATISFACTION: ${negotiation.outcomeSatisfaction}/10
MY STRATEGY WAS: ${negotiation.aiStrategy}
WHAT HAPPENED: ${negotiation.lessonsLearned}

Provide:
1. What I left on the table
2. The single move that cost me most
3. Three alternate paths and their likely outcomes
4. Updated pattern notes
5. What I should do differently next time`
}

export function buildCounterpartyIntelPrompt(negotiation, counterparty) {
  return `Analyze this counterparty before or during the negotiation.

NEGOTIATION CONTEXT:
${negotiation.context}

COUNTERPARTY:
Name: ${negotiation.counterparty?.name || counterparty?.name || 'Unknown'}
Organization: ${negotiation.counterparty?.organization || counterparty?.organization || 'Unknown'}
Known tendencies: ${counterparty?.knownTendencies || 'Unknown'}
Pressure points: ${counterparty?.pressurePoints || 'Unknown'}
Constraints: ${counterparty?.constraints || 'Unknown'}
What has worked before: ${counterparty?.whatWorked || 'Unknown'}
What has failed before: ${counterparty?.whatFailed || 'Unknown'}

Provide:
1. Likely psychology
2. What they probably need that they are not saying
3. Shadow negotiation layer
4. What approach is most likely to work with them
5. What to avoid with them`
}

export function buildRelationshipBriefPrompt(counterparty, negotiations) {
  const summary = negotiations
    .slice(-8)
    .map((item) => `${item.title} | ${item.status} | ${item.outcome || 'no outcome logged'} | satisfaction ${item.outcomeSatisfaction || 'n/a'}`)
    .join('\n')

  return `Build a relationship brief for this counterparty.

COUNTERPARTY:
${counterparty.name} at ${counterparty.organization || 'Independent'}
Relationship type: ${counterparty.relationship}
Known tendencies: ${counterparty.knownTendencies}
Pressure points: ${counterparty.pressurePoints}
Constraints: ${counterparty.constraints}
What worked: ${counterparty.whatWorked}
What failed: ${counterparty.whatFailed}
Current equity: ${counterparty.relationshipEquity}

NEGOTIATION HISTORY:
${summary || 'No prior negotiations logged.'}

Provide:
1. Current state of the relationship
2. Relationship maintenance alert if needed
3. What works with this person
4. What to avoid with this person
5. Best next move to improve leverage and trust`
}

export function buildPrepPrompt(negotiation, counterparty) {
  return `Create a focused pre-negotiation ritual.

NEGOTIATION:
Title: ${negotiation.title}
Context: ${negotiation.context}
Goal: ${negotiation.myGoal}
Target: ${negotiation.myTarget}
Walkaway: ${negotiation.myWalkaway}
BATNA: ${negotiation.myBATNA}
Mood: ${negotiation.moodOnEntry}
Energy: ${negotiation.energyLevel}/5
Need: ${negotiation.needLevel}/5
Advisor persona: ${negotiation.selectedPersona}

COUNTERPARTY NOTES:
${counterparty?.knownTendencies || 'None'}
${counterparty?.whatWorked || 'None'}

Provide:
1. Mental preparation sequence
2. Top three goals in priority order
3. One opening line
4. First five minutes watch list
5. Leverage reminder
6. Confidence calibration`
}

export function buildProfilePrompt(negotiations) {
  return `Based on these ${negotiations.length} negotiations I've logged, build my negotiation DNA profile.

${summarizeForProfile(negotiations)}

Provide:
1. My natural negotiating style
2. My top 3 strengths
3. My top 3 blind spots
4. My signature moves
5. Which negotiator I most resemble and why
6. My optimal emotional state for peak performance
7. Top 3 negotiators I should study
8. Top 3 books from the professor list I should read
9. The single skill I should focus on developing next`
}

export function buildDailyTipPrompt() {
  return `Generate a single powerful negotiation insight for today.
Attribute it to one of the greatest negotiators or professors in the knowledge base.
Make it specific, actionable, and memorable.
Three sentences maximum.`
}

export function buildJournalPrompt(entry) {
  return `This is a ${titleCase(entry.type)} journal entry.

CONTENT:
${entry.content}

Provide:
1. The hidden negotiation pattern in this entry
2. What belief or assumption may be distorting the decision
3. One concrete action for the next negotiation`
}

export function buildMonthlyJournalPrompt(entries) {
  return `Create a monthly negotiation reflection summary based on these journal entries:

${entries.map((entry) => `${entry.type}: ${entry.content}`).join('\n\n')}

Provide:
1. Biggest pattern this month
2. Biggest win
3. Biggest lesson
4. One skill to focus on next month`
}

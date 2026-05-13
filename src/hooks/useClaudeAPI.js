import { useCallback, useMemo, useState } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { STORAGE_KEYS, getDailyTipFallback } from '../utils/helpers'
import {
  CORE_SYSTEM_PROMPT,
  buildCounterpartyIntelPrompt,
  buildDailyTipPrompt,
  buildDebriefPrompt,
  buildDecoderPrompt,
  buildJournalPrompt,
  buildMonthlyJournalPrompt,
  buildPrepPrompt,
  buildProfilePrompt,
  buildRealtimePrompt,
  buildRelationshipBriefPrompt,
  buildStrategyPrompt,
} from '../utils/prompts'

const API_URL = 'https://api.anthropic.com/v1/messages'
const PROXY_URL = import.meta.env.VITE_CLAUDE_PROXY_URL || '/api/claude'
const MODEL = 'claude-sonnet-4-20250514'

function fallbackCoach(title, body) {
  return `${title}\n\n${body}`
}

export function useClaudeAPI() {
  const [apiKey, setApiKey] = useLocalStorage(STORAGE_KEYS.apiKey, '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const hasApiKey = Boolean(apiKey?.trim())
  const prefersProxy = import.meta.env.PROD || import.meta.env.VITE_USE_SERVER_PROXY === 'true'

  const callClaude = useCallback(
    async ({ systemPrompt = CORE_SYSTEM_PROMPT, userMessage, maxTokens = 1400, fallback }) => {
      if (!hasApiKey && !prefersProxy) {
        return fallback ?? 'Add your Anthropic API key to unlock live coaching.'
      }

      setIsLoading(true)
      setError('')

      const payload = {
        model: MODEL,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }

      try {
        if (prefersProxy || !hasApiKey) {
          const proxyResponse = await fetch(PROXY_URL, {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
            },
            body: JSON.stringify(payload),
          })

          if (proxyResponse.ok) {
            const data = await proxyResponse.json()
            return data.content?.map((item) => item.text).join('\n\n')?.trim() ?? fallback ?? ''
          }

          const proxyDetails = await proxyResponse.text()
          if (!hasApiKey) {
            throw new Error(proxyDetails || 'Claude proxy request failed')
          }
        }

        const directResponse = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify(payload),
        })

        if (!directResponse.ok) {
          const details = await directResponse.text()
          throw new Error(details || 'Anthropic request failed')
        }

        const data = await directResponse.json()
        return data.content?.map((item) => item.text).join('\n\n')?.trim() ?? fallback ?? ''
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : 'Unknown Anthropic error'
        setError(message)
        if (!hasApiKey && !prefersProxy) {
          return fallback ?? 'Add your Anthropic API key to unlock live coaching.'
        }
        return fallback ?? `Live coaching failed. ${message}`
      } finally {
        setIsLoading(false)
      }
    },
    [apiKey, hasApiKey, prefersProxy],
  )

  const api = useMemo(
    () => ({
      apiKey,
      setApiKey,
      hasApiKey,
      isLoading,
      error,
      clearError: () => setError(''),
      callClaude,
      async generateDailyTip() {
        const fallback = getDailyTipFallback()
        const response = await callClaude({
          userMessage: buildDailyTipPrompt(),
          maxTokens: 180,
          fallback: fallback.quote,
        })
        return { persona: fallback.persona, text: response }
      },
      async generateStrategy(negotiation) {
        return callClaude({
          userMessage: buildStrategyPrompt(negotiation),
          maxTokens: 1800,
          fallback: fallbackCoach(
            'Situation Analysis',
            `Leverage likely sits around ${negotiation.powerBalance}. Anchor from your target, test their constraints early, and avoid revealing need before you have more information.\n\nOpening Move\nStart with a calm framing statement, a confident anchor, and one question that surfaces their real priorities.\n\nYour Script\nOpening: "I want to make this work if we can structure it the right way. Based on the value and constraints here, my target is ${negotiation.myTarget}. Help me understand what matters most on your side."\nResponse to first counter: "I hear the concern. Walk me through what is driving that number."\nAnchoring: "To make this worthwhile, I need us closer to ${negotiation.myTarget} than ${negotiation.myWalkaway}."\nSilence moment: Make the ask, then stop.\nClosing: "If we can align on these terms today, I'm ready to move."\n\n10 Questions To Ask\n1. What matters most to you besides price?\n2. What internal constraints are shaping this?\n3. What does success look like from your side?\n4. What would make this easy to approve?\n5. Where do you have flexibility?\n6. What happens if we do nothing?\n7. What risk are you most worried about?\n8. What timeline is real?\n9. Who else needs to say yes?\n10. What would make this feel like a strong outcome for both of us?\n\nLandmines\nDo not signal desperation, defend every detail too early, or negotiate against yourself.\n\nHistorical Parallel\n${negotiation.selectedPersona || 'The council'} would frame this as a leverage-and-information problem before debating terms.\n\nDevil's Advocate\nThis strategy fails if you anchor without evidence or fold the moment they push back. Hold, diagnose, then move.`,
          ),
        })
      },
      async generateRealtime(negotiation, userEntry) {
        return callClaude({
          userMessage: buildRealtimePrompt(negotiation, userEntry),
          maxTokens: 600,
          fallback: fallbackCoach(
            'What this move means',
            `They are likely testing your certainty and trying to locate your floor.\n\nExact words to say\n"I hear that. Help me understand what is driving that position."\n\nPosture\nHold.\n\nWatch for next\nLook for whether they explain constraints, dodge specifics, or attempt to rush you.`,
          ),
        })
      },
      async decodeCounterparty(negotiation, statement) {
        return callClaude({
          userMessage: buildDecoderPrompt(negotiation, statement),
          maxTokens: 600,
          fallback: fallbackCoach(
            'Counterparty Decoder',
            'They are likely signaling constraint, preserving optionality, or testing your confidence. Reframe by naming the concern and inviting specifics: "It sounds like there is more behind that. What is the real concern we need to solve?"',
          ),
        })
      },
      async generateDebrief(negotiation) {
        return callClaude({
          userMessage: buildDebriefPrompt(negotiation),
          maxTokens: 900,
          fallback: fallbackCoach(
            'Counterfactual Debrief',
            'You likely left value on the table where you conceded before proving necessity. The costliest move was reacting before clarifying the other side’s real constraint. Next time, test the reason, hold the anchor, and trade concessions for something concrete.',
          ),
        })
      },
      async generateCounterpartyIntel(negotiation, counterparty) {
        return callClaude({
          userMessage: buildCounterpartyIntelPrompt(negotiation, counterparty),
          maxTokens: 850,
          fallback: fallbackCoach(
            'Likely psychology',
            `They are likely protecting optionality while testing your confidence.\n\nWhat they probably need that they are not saying\nClarity, low-risk progress, and proof that your proposal solves a real constraint.\n\nShadow negotiation layer\nThis is not only about terms. It is about control, credibility, and whether they can justify the deal internally.\n\nWhat works\nStay calm, ask diagnostic questions, and trade concessions slowly.\n\nWhat to avoid\nDo not over-explain, rush to close, or signal need before they reveal their own pressure.`,
          ),
        })
      },
      async generateRelationshipBrief(counterparty, negotiations) {
        return callClaude({
          userMessage: buildRelationshipBriefPrompt(counterparty, negotiations),
          maxTokens: 850,
          fallback: fallbackCoach(
            'Relationship state',
            `Current equity is ${counterparty.relationshipEquity}. Protect the relationship without becoming too easy to move.\n\nWhat works\n${counterparty.whatWorked || 'Specific questions, calm pacing, and concrete tradeoffs.'}\n\nWhat to avoid\n${counterparty.whatFailed || 'Untraded concessions, assumptions, and reactive language.'}\n\nBest next move\nArrive with one clear ask, one credible alternative, and one question that surfaces their actual constraint.`,
          ),
        })
      },
      async generatePrep(negotiation, counterparty) {
        return callClaude({
          userMessage: buildPrepPrompt(negotiation, counterparty),
          maxTokens: 900,
          fallback: fallbackCoach(
            'Mental preparation sequence',
            `Breathe, slow the room down internally, and remember that your BATNA is your leverage.\n\nTop three goals\n1. Protect the walkaway.\n2. Test their constraints.\n3. Trade, do not concede.\n\nOpening line\n"I want to make this work if we can structure it the right way. Help me understand what matters most on your side."\n\nFirst five minutes watch list\nTone, timeline pressure, hidden decision makers, and what they refuse to specify.\n\nLeverage reminder\nYour strength comes from options, not urgency.\n\nConfidence calibration\nEnter calm, low-need, and willing to leave without resentment.`,
          ),
        })
      },
      async generateProfile(negotiations) {
        return callClaude({
          userMessage: buildProfilePrompt(negotiations),
          maxTokens: 900,
          fallback:
            'Your natural style is analytical and relationship-aware. Your strengths are preparation, composure, and structured reflection. Your biggest opportunity is stronger anchoring and more visible BATNA building.',
        })
      },
      async generateJournalInsights(entry) {
        return callClaude({
          userMessage: buildJournalPrompt(entry),
          maxTokens: 500,
          fallback:
            'Pattern: you are most effective when you name the real constraint. Distortion: assuming the first objection is the real objection. Action: ask one diagnostic question before making your next concession.',
        })
      },
      async generateMonthlyJournalSummary(entries) {
        return callClaude({
          userMessage: buildMonthlyJournalPrompt(entries),
          maxTokens: 600,
          fallback:
            'Biggest pattern: you learn quickly when you write immediately after negotiations. Biggest win: your clarity is improving. Biggest lesson: do not concede before diagnosing the real objection. Next month focus: stronger first anchors.',
        })
      },
    }),
    [apiKey, callClaude, error, hasApiKey, isLoading, setApiKey],
  )

  return api
}

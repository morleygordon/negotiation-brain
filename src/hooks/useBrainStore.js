import { createContext, createElement, useContext, useEffect, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import {
  DEFAULT_ONBOARDING,
  DEFAULT_PROFILE,
  STORAGE_KEYS,
  buildProfileFromNegotiations,
  createId,
  downloadJson,
  getNegotiationStats,
} from '../utils/helpers'

const BrainStoreContext = createContext(null)

export function BrainStoreProvider({ children }) {
  const [negotiations, setNegotiations] = useLocalStorage(STORAGE_KEYS.negotiations, [])
  const [counterparties, setCounterparties] = useLocalStorage(STORAGE_KEYS.counterparties, [])
  const [userProfile, setUserProfile] = useLocalStorage(STORAGE_KEYS.userProfile, DEFAULT_PROFILE)
  const [journal, setJournal] = useLocalStorage(STORAGE_KEYS.journal, [])
  const [gameScores, setGameScores] = useLocalStorage(STORAGE_KEYS.gameScores, [])
  const [onboarding, setOnboarding] = useLocalStorage(STORAGE_KEYS.onboarding, DEFAULT_ONBOARDING)

  useEffect(() => {
    const heuristic = buildProfileFromNegotiations(negotiations)
    setUserProfile((previous) => ({
      ...heuristic,
      ...previous,
      signatureMoves: heuristic.signatureMoves,
      optimalEmotionalState: heuristic.optimalEmotionalState,
      studyRecommendations: heuristic.studyRecommendations,
      bookRecommendations: heuristic.bookRecommendations,
      focusSkill: heuristic.focusSkill,
      totalNegotiations: heuristic.totalNegotiations,
      winRate: heuristic.winRate,
      avgSatisfaction: heuristic.avgSatisfaction,
    }))
  }, [negotiations, setUserProfile])

  const actions = useMemo(() => {
    function upsertCounterparty(counterpartyInput) {
      if (!counterpartyInput?.name?.trim()) return null

      const id = counterpartyInput.id ?? createId()
      const now = new Date().toISOString()
      const normalized = {
        id,
        name: counterpartyInput.name.trim(),
        organization: counterpartyInput.organization?.trim() ?? '',
        relationship: counterpartyInput.relationship ?? 'unknown',
        notes: counterpartyInput.notes ?? '',
        knownTendencies: counterpartyInput.knownTendencies ?? '',
        pressurePoints: counterpartyInput.pressurePoints ?? '',
        constraints: counterpartyInput.constraints ?? '',
        whatWorked: counterpartyInput.whatWorked ?? '',
        whatFailed: counterpartyInput.whatFailed ?? '',
        lastInteraction: counterpartyInput.lastInteraction ?? now,
        relationshipEquity: counterpartyInput.relationshipEquity ?? 'neutral',
        negotiationHistory: counterpartyInput.negotiationHistory ?? [],
        createdAt: counterpartyInput.createdAt ?? now,
      }

      setCounterparties((previous) => {
        const existing = previous.find((item) => item.id === id)
        if (!existing) return [normalized, ...previous]
        return previous.map((item) => (item.id === id ? { ...item, ...normalized } : item))
      })

      return normalized
    }

    function createNegotiation(input) {
      const now = new Date().toISOString()
      const record = {
        id: createId(),
        createdAt: now,
        updatedAt: now,
        title: input.title,
        type: input.type,
        status: input.status ?? 'preparing',
        counterparty: input.counterparty,
        context: input.context,
        myGoal: input.myGoal,
        myTarget: input.myTarget,
        myWalkaway: input.myWalkaway,
        myBATNA: input.myBATNA,
        theirLikelyGoal: input.theirLikelyGoal,
        theirLikelyBATNA: input.theirLikelyBATNA,
        powerBalance: input.powerBalance,
        outcome: input.outcome ?? '',
        outcomeSatisfaction: input.outcomeSatisfaction ?? 0,
        lessonsLearned: input.lessonsLearned ?? '',
        aiStrategy: input.aiStrategy ?? '',
        aiScript: input.aiScript ?? '',
        aiQuestions: input.aiQuestions ?? [],
        aiCounterpartyIntel: input.aiCounterpartyIntel ?? '',
        aiPrep: input.aiPrep ?? '',
        aiDebrief: input.aiDebrief ?? '',
        negotiations_log: input.negotiations_log ?? [],
        selectedPersona: input.selectedPersona ?? 'Full Council',
        moodOnEntry: input.moodOnEntry,
        energyLevel: Number(input.energyLevel ?? 3),
        needLevel: Number(input.needLevel ?? 3),
        tags: input.tags ?? [],
        upcomingDate: input.upcomingDate ?? '',
      }

      setNegotiations((previous) => [record, ...previous])

      if (record.counterparty?.profileId) {
        setCounterparties((previous) =>
          previous.map((item) =>
            item.id === record.counterparty.profileId
              ? {
                  ...item,
                  lastInteraction: now,
                  negotiationHistory: Array.from(new Set([...(item.negotiationHistory ?? []), record.id])),
                }
              : item,
          ),
        )
      }

      return record
    }

    function updateNegotiation(id, updates) {
      setNegotiations((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                ...updates,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      )
    }

    function updateCounterparty(id, updates) {
      setCounterparties((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                ...updates,
                lastInteraction: updates.lastInteraction ?? item.lastInteraction,
              }
            : item,
        ),
      )
    }

    function saveStrategy(id, strategyText) {
      const lines = strategyText.split('\n').map((line) => line.trim())
      const scriptLine = lines.find((line) => /opening:|opening statement/i.test(line)) ?? lines[0] ?? ''
      const questionLines = lines.filter((line) => /^\d+[).\s]/.test(line) || line.includes('?')).slice(0, 10)
      updateNegotiation(id, {
        aiStrategy: strategyText,
        aiScript: scriptLine,
        aiQuestions: questionLines,
      })
    }

    function addRealtimeLog(id, entry, aiResponse) {
      setNegotiations((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                updatedAt: new Date().toISOString(),
                status: item.status === 'preparing' ? 'active' : item.status,
                negotiations_log: [
                  ...(item.negotiations_log ?? []),
                  {
                    timestamp: new Date().toISOString(),
                    entry,
                    aiResponse,
                  },
                ],
              }
            : item,
        ),
      )
    }

    function addJournalEntry(input) {
      const entry = {
        id: createId(),
        negotiationId: input.negotiationId ?? null,
        date: input.date ?? new Date().toISOString(),
        type: input.type,
        content: input.content,
        aiInsights: input.aiInsights ?? '',
      }
      setJournal((previous) => [entry, ...previous])
      return entry
    }

    function addGameScore(input) {
      const entry = {
        gameId: input.gameId,
        gameName: input.gameName,
        playedAt: new Date().toISOString(),
        score: input.score,
        level: input.level,
        feedback: input.feedback,
      }
      setGameScores((previous) => [entry, ...previous].slice(0, 50))
      return entry
    }

    function exportAllData() {
      downloadJson('negotiation-brain-export.json', {
        exportedAt: new Date().toISOString(),
        negotiations,
        counterparties,
        userProfile,
        journal,
        gameScores,
        onboarding,
      })
    }

    function regenerateProfile(profileText) {
      const heuristic = buildProfileFromNegotiations(negotiations)
      setUserProfile({
        ...heuristic,
        naturalStyle: profileText || heuristic.naturalStyle,
        strengths: heuristic.strengths,
        blindSpots: heuristic.blindSpots,
        tendencies: heuristic.tendencies,
        closestNegotiator: heuristic.closestNegotiator,
        studyRecommendations: heuristic.studyRecommendations,
        bookRecommendations: heuristic.bookRecommendations,
        focusSkill: heuristic.focusSkill,
        signatureMoves: heuristic.signatureMoves,
        optimalEmotionalState: heuristic.optimalEmotionalState,
        aiFullProfile: profileText || '',
        lastProfileUpdate: new Date().toISOString(),
      })
    }

    return {
      setOnboarding,
      upsertCounterparty,
        updateCounterparty,
      createNegotiation,
      updateNegotiation,
      saveStrategy,
      addRealtimeLog,
      addJournalEntry,
      addGameScore,
      exportAllData,
      regenerateProfile,
    }
  }, [counterparties, gameScores, journal, negotiations, onboarding, setCounterparties, setGameScores, setJournal, setNegotiations, setOnboarding, setUserProfile, userProfile])

  const value = useMemo(
    () => ({
      negotiations,
      counterparties,
      userProfile,
      journal,
      gameScores,
      onboarding,
      stats: getNegotiationStats(negotiations),
      ...actions,
    }),
    [actions, counterparties, gameScores, journal, negotiations, onboarding, userProfile],
  )

  return createElement(BrainStoreContext.Provider, { value }, children)
}

export function useBrainStore() {
  const context = useContext(BrainStoreContext)
  if (!context) {
    throw new Error('useBrainStore must be used within BrainStoreProvider')
  }

  return context
}

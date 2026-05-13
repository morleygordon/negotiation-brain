import { useMemo } from 'react'
import { useBrainStore } from './useBrainStore'

export function useNegotiations() {
  const store = useBrainStore()

  return useMemo(
    () => ({
      negotiations: store.negotiations,
      stats: store.stats,
      createNegotiation: store.createNegotiation,
      updateNegotiation: store.updateNegotiation,
      saveStrategy: store.saveStrategy,
      addRealtimeLog: store.addRealtimeLog,
      addGameScore: store.addGameScore,
      getNegotiationById(id) {
        return store.negotiations.find((item) => item.id === id)
      },
    }),
    [store],
  )
}

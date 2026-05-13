import { useMemo } from 'react'
import { useBrainStore } from './useBrainStore'

export function useCounterparties() {
  const store = useBrainStore()

  return useMemo(
    () => ({
      counterparties: store.counterparties,
      upsertCounterparty: store.upsertCounterparty,
      updateCounterparty: store.updateCounterparty,
      getCounterpartyById(id) {
        return store.counterparties.find((item) => item.id === id)
      },
    }),
    [store],
  )
}

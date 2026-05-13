import { useCallback, useEffect, useState } from 'react'

export function useLocalStorage(key, initialValue) {
  const readValue = useCallback(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  }, [initialValue, key])

  const [value, setValue] = useState(readValue)

  useEffect(() => {
    function handleStorage(event) {
      const changedKey = event instanceof CustomEvent ? event.detail?.key : event.key
      if (changedKey === key) {
        setValue(readValue())
      }
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener('local-storage', handleStorage)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('local-storage', handleStorage)
    }
  }, [key, readValue])

  const updateValue = useCallback((nextValue) => {
    try {
      const resolvedValue = nextValue instanceof Function ? nextValue(readValue()) : nextValue
      window.localStorage.setItem(key, JSON.stringify(resolvedValue))
      setValue(resolvedValue)
      window.dispatchEvent(new CustomEvent('local-storage', { detail: { key } }))
    } catch {
      // Ignore storage quota and serialization errors in UI state.
    }
  }, [key, readValue])

  return [value, updateValue]
}

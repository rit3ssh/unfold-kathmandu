import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'unfold-kathmandu:saved'

function readSaved(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useSavedPlaces() {
  const [saved, setSaved] = useState<string[]>(readSaved)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    } catch {
      /* storage may be unavailable in private mode */
    }
  }, [saved])

  const toggle = useCallback((id: string) => {
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }, [])

  return { saved, toggle }
}

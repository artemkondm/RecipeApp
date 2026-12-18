import { useCallback, useEffect, useState } from 'react'
import { getCategories } from '../api/categoriesApi.ts'
import type { Category } from '../types/category.ts'
import { errorText, isNotReady } from '../utils/errors.ts'

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  const reload = useCallback(() => {
    setLoading(true)

    return getCategories()
      .then((data) => {
        setCategories(Array.isArray(data) ? data : [])
        setError(null)
        setUnavailable(false)
      })
      .catch((reason: unknown) => {
        setCategories([])

        if (isNotReady(reason)) {
          setUnavailable(true)
          setError(null)
          return
        }

        setUnavailable(false)
        setError(errorText(reason, 'Не удалось загрузить категории'))
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  return { categories, loading, error, unavailable, reload }
}

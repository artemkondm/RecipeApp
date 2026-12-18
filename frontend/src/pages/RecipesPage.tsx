import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getRecipes } from '../api/recipesApi.ts'
import { RecipeList } from '../components/RecipeList.tsx'
import { SearchBar } from '../components/SearchBar.tsx'
import { useCategories } from '../hooks/useCategories.ts'
import type { Recipe } from '../types/recipe.ts'
import { errorText } from '../utils/errors.ts'

export function RecipesPage() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(() => params.get('search') ?? '')
  const [categoryId, setCategoryId] = useState(() => params.get('categoryId') ?? '')
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { categories, unavailable, error: categoriesError } = useCategories()

  useEffect(() => {
    let active = true

    const timer = window.setTimeout(() => {
      const query = search.trim()
      const parsedCategory = categoryId ? Number(categoryId) : undefined
      const next = new URLSearchParams()
      if (query) next.set('search', query)
      if (categoryId) next.set('categoryId', categoryId)
      setParams(next, { replace: true })

      setLoading(true)
      setError(null)

      getRecipes(query || undefined, Number.isFinite(parsedCategory) ? parsedCategory : undefined)
        .then((data) => {
          if (!active) return
          setRecipes(Array.isArray(data) ? data : [])
        })
        .catch((reason: unknown) => {
          if (!active) return
          setRecipes([])
          setError(errorText(reason, 'Не удалось загрузить рецепты'))
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 300)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search, categoryId, setParams])

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Каталог</h1>

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          categoryId={categoryId}
          categories={categories}
          onCategoryChange={setCategoryId}
        />
      </div>

      {!error && unavailable && (
        <p className="mb-4 text-sm text-base-content/70">
          Фильтр по категориям заработает, когда сервер начнёт отдавать список категорий.
        </p>
      )}
      {!error && categoriesError && <p className="mb-4 text-sm text-error">{categoriesError}</p>}

      {loading && <p className="text-sm">Загрузка...</p>}
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}
      {!loading && !error && (
        <>
          <p className="mb-3 text-sm text-base-content/70">Найдено: {recipes.length}</p>
          <RecipeList recipes={recipes} emptyText="Ничего не нашлось" />
        </>
      )}
    </div>
  )
}

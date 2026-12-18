import { useEffect, useState } from 'react'
import { getFavorites, removeFavorite, type Favorite } from '../api/favoritesApi.ts'
import { RecipeCard } from '../components/RecipeCard.tsx'
import { errorText } from '../utils/errors.ts'

export function FavoritesPage() {
  const [recipes, setRecipes] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    let active = true

    getFavorites()
      .then((result) => {
        if (!active) return
        setRecipes(result)
      })
      .catch((reason: unknown) => {
        if (active) setError(errorText(reason, 'Не удалось загрузить избранное'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function remove(id: number) {
    setBusyId(id)
    setError(null)

    try {
      await removeFavorite(id)
      setRecipes((list) => list.filter((recipe) => recipe.recipeId !== id))
    } catch (reason) {
      setError(errorText(reason, 'Не получилось убрать рецепт'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Избранное</h1>

      {loading && <p className="text-sm">Загрузка...</p>}
      {error && <p className="mb-3 text-sm text-error">{error}</p>}

      {!loading && recipes.length === 0 && !error && (
        <p className="border border-dashed border-base-300 bg-base-100 px-4 py-8 text-center text-sm">
          В избранном пока ничего нет.
        </p>
      )}

      {recipes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <div key={recipe.recipeId}>
              <RecipeCard recipe={{ ...recipe, id: recipe.recipeId }} />
              <button
                type="button"
                className="btn btn-outline btn-sm mt-2 w-full"
                disabled={busyId !== null}
                onClick={() => remove(recipe.recipeId)}
              >
                Убрать
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

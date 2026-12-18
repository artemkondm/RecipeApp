import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteRecipe } from '../api/recipesApi.ts'
import { getMyRecipes } from '../api/usersApi.ts'
import { useAuth } from '../hooks/useAuth.ts'
import type { Recipe } from '../types/recipe.ts'
import { errorText } from '../utils/errors.ts'
import { formatMinutes, roleLabel } from '../utils/format.ts'

export function ProfilePage() {
  const { user } = useAuth()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return

    let active = true

    getMyRecipes()
      .then((data) => {
        if (active) setRecipes(data)
      })
      .catch((reason: unknown) => {
        if (active) setError(errorText(reason, 'Не удалось загрузить рецепты'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user])

  if (!user) return null

  async function remove(recipe: Recipe) {
    if (!window.confirm(`Удалить рецепт «${recipe.title}»?`)) return
    setActionError(null)

    try {
      await deleteRecipe(recipe.id)
      setRecipes((list) => list.filter((item) => item.id !== recipe.id))
    } catch (reason) {
      setActionError(errorText(reason, 'Не получилось удалить рецепт'))
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Личный кабинет</h1>

      <dl className="mb-6 border border-base-300 bg-base-100 px-4 py-2 text-sm">
        <div className="grid gap-1 border-b border-base-300 py-2 sm:grid-cols-[9rem_1fr]">
          <dt className="text-base-content/70">Имя</dt>
          <dd>{user.name}</dd>
        </div>
        <div className="grid gap-1 border-b border-base-300 py-2 sm:grid-cols-[9rem_1fr]">
          <dt className="text-base-content/70">Почта</dt>
          <dd>{user.email}</dd>
        </div>
        <div className="grid gap-1 py-2 sm:grid-cols-[9rem_1fr]">
          <dt className="text-base-content/70">Роль</dt>
          <dd>{roleLabel(user.role)}</dd>
        </div>
      </dl>

      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="text-xl font-semibold">Мои рецепты</h2>
        <Link to="/recipes/new" className="btn btn-primary btn-sm">
          Новый рецепт
        </Link>
      </div>

      {error && <p className="mb-3 text-sm text-error">{error}</p>}
      {actionError && <p className="mb-3 text-sm text-error">{actionError}</p>}
      {loading && <p className="text-sm">Загрузка...</p>}

      {!loading && !error && recipes.length === 0 && (
        <p className="border border-dashed border-base-300 bg-base-100 px-4 py-8 text-center text-sm">
          Ты ещё не публиковал рецепты.
        </p>
      )}

      {!loading && recipes.length > 0 && (
        <div className="border border-base-300 bg-base-100">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="flex flex-col gap-2 border-b border-base-300 px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <Link to={`/recipes/${recipe.id}`} className="font-medium hover:underline">
                  {recipe.title}
                </Link>
                <p className="text-sm text-base-content/70">
                  {recipe.categoryName} · {formatMinutes(recipe.cookingTime)}
                </p>
              </div>
              <div className="flex gap-2">
                <Link to={`/recipes/${recipe.id}/edit`} className="btn btn-outline btn-sm">
                  Изменить
                </Link>
                <button type="button" className="btn btn-outline btn-error btn-sm" onClick={() => remove(recipe)}>
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

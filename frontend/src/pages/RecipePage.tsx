import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addFavorite, getFavorites, removeFavorite } from '../api/favoritesApi.ts'
import { deleteRecipe, getRecipe } from '../api/recipesApi.ts'
import { RecipeImage } from '../components/RecipeImage.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { ApiError } from '../api/http.ts'
import { canManageRecipe } from '../utils/access.ts'
import { errorText } from '../utils/errors.ts'
import { formatDate, formatMinutes, formatServings } from '../utils/format.ts'
import type { Recipe } from '../types/recipe.ts'

export function RecipePage() {
  const params = useParams()
  const id = Number(params.id)
  const navigate = useNavigate()
  const { user } = useAuth()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [favoriteState, setFavoriteState] = useState<{ id: number; userId: number; value: boolean }>()
  const [favoriteBusy, setFavoriteBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const idValid = Number.isInteger(id) && id > 0
  const favoriteLoaded = favoriteState?.id === id && favoriteState.userId === user?.userId
  const favorite = favoriteLoaded && favoriteState.value

  useEffect(() => {
    if (!idValid) return

    let active = true

    getRecipe(id)
      .then((data) => {
        if (active) setRecipe(data)
      })
      .catch((reason: unknown) => {
        if (!active) return
        if (reason instanceof ApiError && reason.status === 404) setError('Рецепт не найден')
        else setError(errorText(reason, 'Не удалось открыть рецепт'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, idValid])

  useEffect(() => {
    if (!user || !idValid) return

    let active = true

    getFavorites()
      .then((result) => {
        if (!active) return
        setFavoriteState({
          id,
          userId: user.userId,
          value: result.some((item) => item.recipeId === id),
        })
      })
      .catch((reason: unknown) => {
        if (active) setActionError(errorText(reason, 'Не удалось загрузить избранное'))
      })

    return () => {
      active = false
    }
  }, [user, id, idValid])

  async function toggleFavorite() {
    if (!user) {
      navigate('/login', { state: { from: `/recipes/${id}` } })
      return
    }

    setFavoriteBusy(true)
    setActionError(null)

    try {
      if (favorite) {
        await removeFavorite(id)
      } else {
        await addFavorite(id)
      }
      setFavoriteState({ id, userId: user.userId, value: !favorite })
    } catch (reason) {
      setActionError(errorText(reason, 'Не получилось обновить избранное'))
    } finally {
      setFavoriteBusy(false)
    }
  }

  async function remove() {
    if (!recipe) return
    if (!window.confirm(`Удалить рецепт «${recipe.title}»?`)) return

    setDeleting(true)
    setActionError(null)

    try {
      await deleteRecipe(recipe.id)
      navigate('/recipes')
    } catch (reason) {
      setActionError(errorText(reason, 'Не получилось удалить рецепт'))
      setDeleting(false)
    }
  }

  if (!idValid) {
    return (
      <div>
        <p className="mb-3">Рецепт не найден</p>
        <Link to="/recipes" className="text-sm text-primary hover:underline">
          Вернуться в каталог
        </Link>
      </div>
    )
  }

  if (loading) return <p className="text-sm">Загрузка...</p>
  if (error || !recipe) {
    return (
      <div>
        <p className="mb-3">{error ?? 'Рецепт не найден'}</p>
        <Link to="/recipes" className="text-sm text-primary hover:underline">
          Вернуться в каталог
        </Link>
      </div>
    )
  }

  const ingredients = recipe.ingredients ?? []
  const steps = recipe.steps ?? []
  const manageable = canManageRecipe(user, recipe)

  return (
    <article>
      <Link to="/recipes" className="text-sm text-primary hover:underline">
        ← К каталогу
      </Link>
      {recipe.image && (
        <div className="mt-4 max-w-3xl overflow-hidden rounded-box border border-base-300">
          <RecipeImage image={recipe.image} title={recipe.title} variant="cover" />
        </div>
      )}
      <h1 className="mt-4 text-2xl font-bold break-words">{recipe.title}</h1>
      <p className="mt-2 text-sm text-base-content/70">
        {recipe.categoryName || 'Без категории'} · {recipe.authorName || 'Автор'} ·{' '}
        {formatDate(recipe.dateCreated)}
      </p>

      <p className="mt-4 whitespace-pre-wrap">{recipe.description}</p>
      <p className="mt-3 text-sm">
        {formatMinutes(recipe.cookingTime)} · {formatServings(recipe.servings)}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-outline"
          disabled={favoriteBusy || (user !== null && !favoriteLoaded)}
          onClick={toggleFavorite}
        >
          {favorite ? 'Убрать из избранного' : 'В избранное'}
        </button>
        {manageable && (
          <>
            <Link to={`/recipes/${recipe.id}/edit`} className="btn btn-outline">
              Изменить
            </Link>
            <button type="button" className="btn btn-outline btn-error" disabled={deleting} onClick={remove}>
              {deleting ? 'Удаляю...' : 'Удалить'}
            </button>
          </>
        )}
      </div>

      {actionError && <p className="mt-2 text-sm text-error">{actionError}</p>}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="border border-base-300 bg-base-100 p-4">
          <h2 className="mb-3 text-lg font-semibold">Ингредиенты</h2>
          {ingredients.length === 0 ? (
            <p className="text-sm text-base-content/70">Список пуст</p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {ingredients.map((item, index) => (
                  <tr key={`${item.name}-${index}`} className="border-b border-base-300 last:border-b-0">
                    <td className="py-2 pr-3">{item.name}</td>
                    <td className="py-2 text-right whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="border border-base-300 bg-base-100 p-4">
          <h2 className="mb-3 text-lg font-semibold">Приготовление</h2>
          {steps.length === 0 ? (
            <p className="text-sm text-base-content/70">Шагов нет</p>
          ) : (
            <ol className="list-decimal space-y-4 pl-5 text-sm">
              {steps.map((step) => (
                <li key={step.id} value={step.stepNumber}>
                  {step.image && (
                    <RecipeImage image={step.image} title={`Шаг ${step.stepNumber}`} variant="step" />
                  )}
                  <p className="whitespace-pre-wrap">{step.description}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </article>
  )
}

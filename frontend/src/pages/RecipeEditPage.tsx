import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/http.ts'
import { getRecipe, updateRecipe } from '../api/recipesApi.ts'
import { RecipeForm } from '../components/RecipeForm.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { useCategories } from '../hooks/useCategories.ts'
import type { Recipe } from '../types/recipe.ts'
import { canManageRecipe, isAdmin } from '../utils/access.ts'
import { errorText } from '../utils/errors.ts'

export function RecipeEditPage() {
  const params = useParams()
  const id = Number(params.id)
  const navigate = useNavigate()
  const { user } = useAuth()
  const { categories, unavailable, error: categoriesError } = useCategories()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const idValid = Number.isInteger(id) && id > 0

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

  if (!canManageRecipe(user, recipe)) {
    return <p>Этот рецепт может менять только автор или администратор.</p>
  }

  const hint = unavailable
    ? 'Список категорий с сервера пока не приходит. Впиши id категории числом.'
    : categoriesError

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Редактирование</h1>
      <RecipeForm
        key={recipe.id}
        initial={recipe}
        allowImages={isAdmin(user)}
        categories={categories}
        categoryHint={hint}
        submitLabel="Сохранить"
        cancelTo={`/recipes/${recipe.id}`}
        onSubmit={async (data) => {
          await updateRecipe(recipe.id, data, isAdmin(user))
          navigate(`/recipes/${recipe.id}`)
        }}
      />
    </div>
  )
}

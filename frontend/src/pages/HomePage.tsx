import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getRecipes } from '../api/recipesApi.ts'
import { RecipeList } from '../components/RecipeList.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { useCategories } from '../hooks/useCategories.ts'
import type { Recipe } from '../types/recipe.ts'
import { errorText } from '../utils/errors.ts'

export function HomePage() {
  const { user } = useAuth()
  const { categories } = useCategories()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    getRecipes()
      .then((data) => {
        if (active) setRecipes(Array.isArray(data) ? data : [])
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
  }, [])

  const latest = recipes.slice(0, 6)

  return (
    <div>
      <section className="mb-8 border border-base-300 bg-base-100 px-4 py-5">
        <h1 className="text-2xl font-bold">Что приготовить</h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed">
          Каталог рецептов: смотреть можно без регистрации. Свой рецепт получится добавить после входа.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/recipes" className="btn btn-primary">
            Открыть каталог
          </Link>
          {user && (
            <Link to="/recipes/new" className="btn btn-outline">
              Добавить рецепт
            </Link>
          )}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-semibold">Категории</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/recipes?categoryId=${category.id}`}
                className="btn btn-outline btn-sm"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="text-xl font-semibold">Последние рецепты</h2>
          {recipes.length > 6 && (
            <Link to="/recipes" className="text-sm text-primary hover:underline">
              Все рецепты
            </Link>
          )}
        </div>

        {loading && <p className="text-sm">Загрузка...</p>}
        {error && (
          <div role="alert" className="alert alert-error">
            <span>{error}</span>
          </div>
        )}
        {!loading && !error && (
          <RecipeList recipes={latest} emptyText="Пока нет ни одного рецепта" />
        )}
      </section>
    </div>
  )
}

import { useNavigate } from 'react-router-dom'
import { createRecipe } from '../api/recipesApi.ts'
import { RecipeForm } from '../components/RecipeForm.tsx'
import { useCategories } from '../hooks/useCategories.ts'

export function RecipeCreatePage() {
  const navigate = useNavigate()
  const { categories, unavailable, error } = useCategories()
  const hint = unavailable
    ? 'Список категорий с сервера пока не приходит. Впиши id категории числом.'
    : error

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Новый рецепт</h1>
      <RecipeForm
        categories={categories}
        categoryHint={hint}
        submitLabel="Опубликовать"
        cancelTo="/recipes"
        onSubmit={async (data) => {
          const created = await createRecipe(data)
          if (created?.id) navigate(`/recipes/${created.id}`)
          else navigate('/recipes')
        }}
      />
    </div>
  )
}

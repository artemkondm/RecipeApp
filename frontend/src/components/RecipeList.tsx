import type { Recipe } from '../types/recipe.ts'
import { RecipeCard } from './RecipeCard.tsx'

export function RecipeList({
  recipes,
  emptyText = 'Пока пусто',
}: {
  recipes: Recipe[]
  emptyText?: string
}) {
  if (recipes.length === 0) {
    return (
      <p className="border border-dashed border-base-300 bg-base-100 px-4 py-8 text-center text-sm text-base-content/70">
        {emptyText}
      </p>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  )
}

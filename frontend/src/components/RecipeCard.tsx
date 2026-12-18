import { Link } from 'react-router-dom'
import type { Recipe } from '../types/recipe.ts'
import { formatMinutes } from '../utils/format.ts'
import { RecipeImage } from './RecipeImage.tsx'

type RecipeCardData = Pick<Recipe, 'id' | 'title' | 'image' | 'categoryName' | 'authorName'> &
  Partial<Pick<Recipe, 'description' | 'cookingTime'>>

export function RecipeCard({ recipe }: { recipe: RecipeCardData }) {
  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="block overflow-hidden rounded-box border border-base-300 bg-base-100 hover:border-primary"
    >
      <RecipeImage image={recipe.image} title={recipe.title} />
      <div className="p-3">
        <p className="text-xs text-base-content/60">{recipe.categoryName || 'Без категории'}</p>
        <h2 className="mt-1 font-semibold break-words">{recipe.title}</h2>
        {recipe.description && (
          <p className="mt-2 line-clamp-2 text-sm text-base-content/80">{recipe.description}</p>
        )}
        <div className="mt-3 flex justify-between gap-2 text-xs text-base-content/60">
          {recipe.cookingTime !== undefined && <span>{formatMinutes(recipe.cookingTime)}</span>}
          <span className="truncate">{recipe.authorName}</span>
        </div>
      </div>
    </Link>
  )
}

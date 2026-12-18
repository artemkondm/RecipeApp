import { apiRequest } from './http.ts'
import type { Recipe } from '../types/recipe.ts'

export function getMyRecipes() {
  return apiRequest<Recipe[]>('/api/account/recipes')
}

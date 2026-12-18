import type { AuthResponse } from '../types/auth.ts'
import type { Recipe } from '../types/recipe.ts'

export function isAdmin(user: AuthResponse | null) {
  return user?.role.toLowerCase() === 'admin'
}

export function canManageRecipe(user: AuthResponse | null, recipe: Recipe) {
  if (!user) return false
  if (isAdmin(user)) return true
  if (recipe.authorId > 0) return recipe.authorId === user.userId
  return recipe.authorName === user.name
}

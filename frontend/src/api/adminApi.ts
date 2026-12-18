import { apiRequest } from './http.ts'
import type { AdminUser } from '../types/user.ts'
import type { Recipe } from '../types/recipe.ts'

export function getAdminRecipes() {
  return apiRequest<Recipe[]>('/api/admin/recipes')
}

export function deleteAdminRecipe(id: number) {
  return apiRequest<void>(`/api/admin/recipes/${id}`, { method: 'DELETE' })
}

export function getUsers() {
  return apiRequest<AdminUser[]>('/api/admin/users')
}

export function blockUser(id: number) {
  return apiRequest<unknown>(`/api/admin/users/${id}/block`, { method: 'PUT' })
}

export function unblockUser(id: number) {
  return apiRequest<unknown>(`/api/admin/users/${id}/unblock`, { method: 'PUT' })
}

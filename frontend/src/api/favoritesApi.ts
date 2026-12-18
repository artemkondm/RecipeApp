import { apiRequest } from './http.ts'

export interface Favorite {
  recipeId: number
  title: string
  image: string | null
  categoryName: string
  authorName: string
  dateAdded: string
}

const endpoint = '/api/account/favorites'

export function getFavorites() {
  return apiRequest<Favorite[]>(endpoint)
}

export function addFavorite(recipeId: number) {
  return apiRequest<{ message: string }>(`${endpoint}/${recipeId}`, { method: 'POST' })
}

export function removeFavorite(recipeId: number) {
  return apiRequest<void>(`${endpoint}/${recipeId}`, { method: 'DELETE' })
}

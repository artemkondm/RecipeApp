import { apiRequest } from './http.ts'
import type { Category, CategoryRequest } from '../types/category.ts'

export function getCategories() {
  return apiRequest<Category[]>('/api/categories')
}

export function createCategory(data: CategoryRequest) {
  return apiRequest<Category>('/api/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateCategory(id: number, data: CategoryRequest) {
  return apiRequest<Category>(`/api/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteCategory(id: number) {
  return apiRequest<void>(`/api/categories/${id}`, {
    method: 'DELETE',
  })
}

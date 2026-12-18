import { apiRequest } from './http.ts'
import type { CreateRecipeRequest, Recipe, UpdateRecipeRequest } from '../types/recipe.ts'

export function getRecipes(search?: string, categoryId?: number) {
  const params = new URLSearchParams()

  if (search) params.set('search', search)
  if (categoryId !== undefined) params.set('categoryId', String(categoryId))

  const query = params.toString()
  return apiRequest<Recipe[]>(`/api/recipes${query ? `?${query}` : ''}`)
}

export function getRecipe(id: number) {
  return apiRequest<Recipe>(`/api/recipes/${id}`)
}

function recipeFormData(data: CreateRecipeRequest) {
  const form = new FormData()
  form.set('Title', data.title)
  form.set('Description', data.description)
  form.set('CookingTime', String(data.cookingTime))
  form.set('Servings', String(data.servings))
  form.set('CategoryId', String(data.categoryId))
  if (data.image) form.set('Image', data.image)

  data.ingredients.forEach((ingredient, index) => {
    form.set(`Ingredients[${index}].Name`, ingredient.name)
    form.set(`Ingredients[${index}].Quantity`, String(ingredient.quantity).replace('.', ','))
    form.set(`Ingredients[${index}].Unit`, ingredient.unit)
  })
  data.steps.forEach((step, index) => {
    form.set(`Steps[${index}].Description`, step.description)
    if (step.id !== undefined) form.set(`Steps[${index}].Id`, String(step.id))
    if (step.image) form.set(`Steps[${index}].Image`, step.image)
  })

  return form
}

export function createRecipe(data: CreateRecipeRequest) {
  return apiRequest<Recipe>('/api/recipes', {
    method: 'POST',
    body: recipeFormData(data),
  })
}

export function updateRecipe(id: number, data: UpdateRecipeRequest, admin: boolean) {
  const endpoint = admin ? '/api/admin/recipes' : '/api/recipes'
  return apiRequest<Recipe>(`${endpoint}/${id}`, {
    method: 'PUT',
    body: recipeFormData(data),
  })
}

export function deleteRecipe(id: number) {
  return apiRequest<void>(`/api/recipes/${id}`, {
    method: 'DELETE',
  })
}

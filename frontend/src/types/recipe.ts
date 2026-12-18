export interface Ingredient {
  name: string
  quantity: number
  unit: string
}

export interface RecipeStep {
  id: number
  stepNumber: number
  description: string
  image: string | null
}

export interface Recipe {
  id: number
  title: string
  description: string
  image: string | null
  cookingTime: number
  servings: number
  dateCreated: string
  authorName: string
  categoryName: string
  ingredients: Ingredient[]
  steps: RecipeStep[]
  authorId: number
  categoryId: number
}

export interface CreateRecipeRequest {
  title: string
  description: string
  cookingTime: number
  servings: number
  categoryId: number
  ingredients: Ingredient[]
  image?: File
  steps: { id?: number; description: string; image?: File }[]
}

export type UpdateRecipeRequest = CreateRecipeRequest

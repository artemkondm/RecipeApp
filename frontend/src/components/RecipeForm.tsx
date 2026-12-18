import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Category } from '../types/category.ts'
import type { CreateRecipeRequest, Ingredient, Recipe } from '../types/recipe.ts'
import { errorText, fieldErrors } from '../utils/errors.ts'

type IngredientRow = {
  key: number
  name: string
  quantity: string
  unit: string
}

type StepRow = {
  key: number
  id?: number
  text: string
  image?: File
}

let nextKey = 1

function makeKey() {
  nextKey += 1
  return nextKey
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-error">{error}</span>}
    </label>
  )
}

function parseQuantity(value: string) {
  return Number(value.trim().replace(',', '.'))
}

export function RecipeForm({
  initial,
  categories,
  categoryHint,
  submitLabel,
  cancelTo,
  onSubmit,
  allowImages = true,
}: {
  initial?: Recipe
  categories: Category[]
  categoryHint: string | null
  submitLabel: string
  cancelTo: string
  onSubmit: (data: CreateRecipeRequest) => Promise<void>
  allowImages?: boolean
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [image, setImage] = useState<File>()
  const [cookingTime, setCookingTime] = useState(initial ? String(initial.cookingTime) : '')
  const [servings, setServings] = useState(initial ? String(initial.servings) : '')
  const [categoryId, setCategoryId] = useState(initial?.categoryId ? String(initial.categoryId) : '')
  const [categoryTouched, setCategoryTouched] = useState(false)
  const [ingredients, setIngredients] = useState<IngredientRow[]>(() => {
    if (initial?.ingredients?.length) {
      return initial.ingredients.map((item) => ({
        key: makeKey(),
        name: item.name,
        quantity: String(item.quantity).replace('.', ','),
        unit: item.unit,
      }))
    }

    return [{ key: makeKey(), name: '', quantity: '', unit: '' }]
  })
  const [steps, setSteps] = useState<StepRow[]>(() => {
    if (initial?.steps?.length) {
      return initial.steps.map((step) => ({ key: makeKey(), id: step.id, text: step.description }))
    }

    return [{ key: makeKey(), text: '' }]
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const matchedCategoryId = categories.find((category) => category.name === initial?.categoryName)?.id
  const selectedCategoryId = categoryTouched
    ? categoryId
    : categoryId || (matchedCategoryId ? String(matchedCategoryId) : '')

  function updateIngredient(key: number, patch: Partial<IngredientRow>) {
    setIngredients((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)))
  }

  function updateStep(key: number, patch: Partial<StepRow>) {
    setSteps((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const nextErrors: Record<string, string> = {}
    const cleanTitle = title.trim()
    const cleanDescription = description.trim()
    const time = Number(cookingTime)
    const portions = Number(servings)
    const parsedCategory = Number(selectedCategoryId)

    if (!cleanTitle) nextErrors.title = 'Укажи название'
    else if (cleanTitle.length > 150) nextErrors.title = 'Не длиннее 150 символов'

    if (!cleanDescription) nextErrors.description = 'Добавь описание'
    else if (cleanDescription.length > 2000) nextErrors.description = 'Не длиннее 2000 символов'

    if (!Number.isInteger(time) || time < 1 || time > 1440) {
      nextErrors.cookingTime = 'Время от 1 до 1440 минут'
    }

    if (!Number.isInteger(portions) || portions < 1 || portions > 100) {
      nextErrors.servings = 'Порций от 1 до 100'
    }

    if (!Number.isInteger(parsedCategory) || parsedCategory < 1) {
      nextErrors.categoryId = categories.length > 0 ? 'Выбери категорию' : 'Впиши id категории'
    }

    const preparedIngredients: Ingredient[] = []

    if (ingredients.length === 0) {
      nextErrors.ingredients = 'Добавь хотя бы один ингредиент'
    } else {
      for (const row of ingredients) {
        const name = row.name.trim()
        const unit = row.unit.trim()
        const quantity = parseQuantity(row.quantity)

        if (!name || name.length > 100 || !unit || unit.length > 100) {
          nextErrors.ingredients = 'У каждого ингредиента нужны название, количество и единица'
          break
        }

        if (!(quantity >= 0.01) || quantity > 10000) {
          nextErrors.ingredients = 'Укажи количество от 0,01 до 10 000. Дробную часть отделяй запятой.'
          break
        }

        preparedIngredients.push({ name, quantity, unit })
      }
    }

    const preparedSteps = steps.map((step) => ({
      id: step.id,
      description: step.text.trim(),
      image: step.image,
    }))
    if (preparedSteps.length === 0 || preparedSteps.some((step) => !step.description)) {
      nextErrors.steps = 'Заполни все шаги или убери пустые'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)

    try {
      await onSubmit({
        title: cleanTitle,
        description: cleanDescription,
        cookingTime: time,
        servings: portions,
        categoryId: parsedCategory,
        image,
        ingredients: preparedIngredients,
        steps: preparedSteps,
      })
    } catch (error) {
      const fields = fieldErrors(error)
      setErrors(fields)
      const known = ['title', 'description', 'cookingTime', 'servings', 'categoryId']
      const hasKnown = known.some((key) => fields[key])
      setFormError(hasKnown ? 'Проверь поля ниже' : errorText(error, 'Не получилось сохранить рецепт'))
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <div role="alert" className="alert alert-error">
          <span>{formError}</span>
        </div>
      )}

      <Field label="Название" error={errors.title}>
        <input
          className="input w-full"
          value={title}
          maxLength={150}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>

      <Field label="Описание" error={errors.description}>
        <textarea
          className="textarea w-full"
          rows={4}
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>

      {allowImages && (
        <Field label="Фото рецепта">
          <input
            type="file"
            accept=".jpg,.jpeg,.png"
            className="file-input w-full"
            onChange={(event) => setImage(event.target.files?.[0])}
          />
        </Field>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Время, минуты" error={errors.cookingTime}>
          <input
            className="input w-full"
            type="number"
            min={1}
            max={1440}
            step={1}
            value={cookingTime}
            onChange={(event) => setCookingTime(event.target.value)}
          />
        </Field>
        <Field label="Порции" error={errors.servings}>
          <input
            className="input w-full"
            type="number"
            min={1}
            max={100}
            step={1}
            value={servings}
            onChange={(event) => setServings(event.target.value)}
          />
        </Field>
      </div>

      <Field label="Категория" error={errors.categoryId}>
        {categories.length > 0 ? (
          <select
            className="select w-full"
            value={selectedCategoryId}
            onChange={(event) => {
              setCategoryTouched(true)
              setCategoryId(event.target.value)
            }}
          >
            <option value="">Выбери категорию</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        ) : (
          <input
            className="input w-full"
            inputMode="numeric"
            placeholder="Например, 1"
            value={selectedCategoryId}
            onChange={(event) => {
              setCategoryTouched(true)
              setCategoryId(event.target.value)
            }}
          />
        )}
        {categoryHint && !errors.categoryId && (
          <span className="mt-1 block text-sm text-base-content/70">{categoryHint}</span>
        )}
      </Field>

      <div>
        <p className="mb-2 text-sm">Ингредиенты</p>
        <div className="space-y-2">
          {ingredients.map((row) => (
            <div key={row.key} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_auto]">
              <input
                className="input w-full"
                placeholder="Яйца"
                value={row.name}
                maxLength={100}
                onChange={(event) => updateIngredient(row.key, { name: event.target.value })}
              />
              <input
                className="input w-full"
                placeholder="1,5"
                aria-label="Количество ингредиента"
                inputMode="decimal"
                value={row.quantity}
                onChange={(event) => {
                  const quantity = event.target.value.replaceAll('.', ',')
                  if (/^\d*(?:,\d*)?$/.test(quantity)) updateIngredient(row.key, { quantity })
                }}
              />
              <input
                className="input w-full"
                placeholder="шт."
                value={row.unit}
                maxLength={100}
                onChange={(event) => updateIngredient(row.key, { unit: event.target.value })}
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setIngredients((rows) => rows.filter((item) => item.key !== row.key))}
              >
                Убрать
              </button>
            </div>
          ))}
        </div>
        {errors.ingredients && <p className="mt-1 text-sm text-error">{errors.ingredients}</p>}
        <button
          type="button"
          className="btn btn-outline btn-sm mt-2"
          onClick={() =>
            setIngredients((rows) => [...rows, { key: makeKey(), name: '', quantity: '', unit: '' }])
          }
        >
          Добавить ингредиент
        </button>
      </div>

      <div>
        <p className="mb-2 text-sm">Шаги</p>
        <div className="space-y-2">
          {steps.map((step, index) => (
            <div key={step.key}>
              <div className="flex gap-2">
                <span className="pt-2 text-sm text-base-content/60">{index + 1}.</span>
                <input
                  className="input min-w-0 flex-1"
                  placeholder="Что сделать на этом шаге"
                  value={step.text}
                  onChange={(event) => updateStep(step.key, { text: event.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm shrink-0"
                  onClick={() => setSteps((rows) => rows.filter((item) => item.key !== step.key))}
                >
                  Убрать
                </button>
              </div>
              {allowImages && (
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  aria-label={`Фото шага ${index + 1}`}
                  className="file-input file-input-sm mt-2 w-full"
                  onChange={(event) => updateStep(step.key, { image: event.target.files?.[0] })}
                />
              )}
            </div>
          ))}
        </div>
        {errors.steps && <p className="mt-1 text-sm text-error">{errors.steps}</p>}
        <button
          type="button"
          className="btn btn-outline btn-sm mt-2"
          onClick={() => setSteps((rows) => [...rows, { key: makeKey(), text: '' }])}
        >
          Добавить шаг
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Сохраняю...' : submitLabel}
        </button>
        <Link to={cancelTo} className="btn btn-ghost">
          Отмена
        </Link>
      </div>
    </form>
  )
}

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { blockUser, deleteAdminRecipe, getAdminRecipes, getUsers, unblockUser } from '../api/adminApi.ts'
import { createCategory, deleteCategory, updateCategory } from '../api/categoriesApi.ts'
import { useCategories } from '../hooks/useCategories.ts'
import type { Recipe } from '../types/recipe.ts'
import type { AdminUser } from '../types/user.ts'
import { errorText, isNotReady } from '../utils/errors.ts'
import { formatDate, roleLabel } from '../utils/format.ts'

function AdminRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    return getAdminRecipes()
      .then((data) => {
        setRecipes(Array.isArray(data) ? data : [])
        setError(null)
      })
      .catch((reason: unknown) => {
        setRecipes([])
        setError(errorText(reason, 'Не удалось загрузить рецепты'))
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function remove(recipe: Recipe) {
    if (!window.confirm(`Удалить «${recipe.title}»?`)) return
    setError(null)

    try {
      await deleteAdminRecipe(recipe.id)
      setRecipes((list) => list.filter((item) => item.id !== recipe.id))
    } catch (reason) {
      setError(errorText(reason, 'Не получилось удалить рецепт'))
    }
  }

  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Рецепты</h2>
      {loading && <p className="text-sm">Загрузка...</p>}
      {error && <p className="mb-3 text-sm text-error">{error}</p>}
      {!loading && recipes.length === 0 && !error && <p className="text-sm">Рецептов нет.</p>}
      {recipes.length > 0 && (
        <div className="overflow-x-auto border border-base-300 bg-base-100">
          <table className="table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Автор</th>
                <th>Категория</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((recipe) => (
                <tr key={recipe.id}>
                  <td>{recipe.title}</td>
                  <td>{recipe.authorName}</td>
                  <td>{recipe.categoryName}</td>
                  <td className="whitespace-nowrap">
                    <Link to={`/recipes/${recipe.id}`} className="btn btn-ghost btn-sm">
                      Открыть
                    </Link>
                    <Link to={`/recipes/${recipe.id}/edit`} className="btn btn-ghost btn-sm">
                      Изменить
                    </Link>
                    <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => remove(recipe)}>
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function AdminCategories() {
  const { categories, loading, error, unavailable, reload } = useCategories()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function startEdit(id: number) {
    const category = categories.find((item) => item.id === id)
    if (!category) return
    setEditingId(id)
    setName(category.name)
    setDescription(category.description ?? '')
    setFormError(null)
  }

  function resetForm() {
    setEditingId(null)
    setName('')
    setDescription('')
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (!name.trim()) {
      setFormError('Введи название')
      return
    }

    setSaving(true)

    try {
      const body = { name: name.trim(), description: description.trim() || null }
      if (editingId) await updateCategory(editingId, body)
      else await createCategory(body)
      resetForm()
      await reload()
    } catch (reason) {
      setFormError(
        isNotReady(reason)
          ? 'Метод категорий на сервере ещё не включён'
          : errorText(reason, 'Не получилось сохранить категорию'),
      )
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: number, categoryName: string) {
    if (!window.confirm(`Удалить категорию «${categoryName}»?`)) return
    setFormError(null)

    try {
      await deleteCategory(id)
      if (editingId === id) resetForm()
      await reload()
    } catch (reason) {
      setFormError(errorText(reason, 'Не получилось удалить категорию'))
    }
  }

  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Категории</h2>
      {unavailable && (
        <p className="mb-3 text-sm text-base-content/70">Список категорий с сервера пока не приходит.</p>
      )}
      {error && <p className="mb-3 text-sm text-error">{error}</p>}
      {formError && <p className="mb-3 text-sm text-error">{formError}</p>}

      <form onSubmit={save} className="mb-4 grid gap-2 border border-base-300 bg-base-100 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <input
          className="input w-full"
          placeholder="Название"
          value={name}
          maxLength={100}
          onChange={(event) => setName(event.target.value)}
        />
        <input
          className="input w-full"
          placeholder="Описание, можно пустое"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <div className="flex gap-2">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {editingId ? 'Сохранить' : 'Добавить'}
          </button>
          {editingId && (
            <button className="btn btn-ghost" type="button" onClick={resetForm}>
              Отмена
            </button>
          )}
        </div>
      </form>

      {loading && <p className="text-sm">Загрузка...</p>}
      {!loading && categories.length > 0 && (
        <ul className="border border-base-300 bg-base-100">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-col gap-2 border-b border-base-300 px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{category.name}</p>
                {category.description && <p className="text-sm text-base-content/70">{category.description}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(category.id)}>
                  Изменить
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-error btn-sm"
                  onClick={() => remove(category.id, category.name)}
                >
                  Удалить
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    return getUsers()
      .then((data) => {
        if (!Array.isArray(data)) {
          setError('Сервер вернул непонятный список пользователей')
          setUsers([])
          return
        }
        setUsers(data)
        setError(null)
        setUnavailable(false)
      })
      .catch((reason: unknown) => {
        setUsers([])
        if (isNotReady(reason)) {
          setUnavailable(true)
          setError(null)
          return
        }
        setUnavailable(false)
        setError(errorText(reason, 'Не удалось загрузить пользователей'))
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function changeBlock(id: number, block: boolean) {
    if (!window.confirm(block ? 'Заблокировать пользователя?' : 'Разблокировать пользователя?')) return
    setBusyId(id)
    setError(null)

    try {
      if (block) await blockUser(id)
      else await unblockUser(id)
      await load()
    } catch (reason) {
      setError(errorText(reason, 'Не получилось изменить пользователя'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Пользователи</h2>
      {unavailable && (
        <p className="text-sm text-base-content/70">Список пользователей на сервере ещё не сделан.</p>
      )}
      {loading && <p className="text-sm">Загрузка...</p>}
      {error && <p className="mb-3 text-sm text-error">{error}</p>}
      {users.length > 0 && (
        <div className="overflow-x-auto border border-base-300 bg-base-100">
          <table className="table">
            <thead>
              <tr>
                <th>Имя</th>
                <th>Почта</th>
                <th>Роль</th>
                <th>Регистрация</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((person) => (
                <tr key={person.id}>
                  <td>{person.name}</td>
                  <td>{person.email}</td>
                  <td>{roleLabel(person.role)}</td>
                  <td>{person.dateRegistered ? formatDate(person.dateRegistered) : '—'}</td>
                  <td className="whitespace-nowrap">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busyId === person.id}
                      onClick={() => changeBlock(person.id, true)}
                    >
                      Заблокировать
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busyId === person.id}
                      onClick={() => changeBlock(person.id, false)}
                    >
                      Разблокировать
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export function AdminPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold">Админка</h1>
        <p className="mt-2 max-w-2xl text-sm text-base-content/70">
          Отсюда можно править рецепты, категории и пользователей.
        </p>
      </div>
      <AdminRecipes />
      <AdminCategories />
      <AdminUsers />
    </div>
  )
}

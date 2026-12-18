import { clearAuth, isTokenExpired, readAuth } from '../utils/authStorage.ts'

// Все запросы к backend идут через эту функцию.
// Базовый адрес один: пустой VITE_API_URL значит «тот же сайт», а Vite проксирует /api.
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, data: unknown, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function messageFrom(status: number, data: unknown, endpoint: string) {
  if ((status === 401 || status === 409) && endpoint === '/auth/login') {
    return 'Неверная почта или пароль либо аккаунт заблокирован'
  }
  if (typeof data === 'string' && data.trim()) return data

  if (data && typeof data === 'object') {
    const body = data as {
      message?: unknown
      detail?: unknown
      title?: unknown
      errors?: Record<string, unknown>
    }

    if (typeof body.message === 'string' && body.message.trim()) return body.message
    if (typeof body.detail === 'string' && body.detail.trim()) return body.detail

    if (body.errors && typeof body.errors === 'object') {
      const lines = Object.values(body.errors).flatMap((item) =>
        Array.isArray(item) ? item.map(String) : [],
      )
      if (lines.length > 0) return lines.join(' ')
    }

    if (typeof body.title === 'string' && !body.title.toLowerCase().includes('validation')) {
      return body.title
    }
  }

  if (status === 400) return 'Проверь правильность заполнения полей'
  if (status === 401) return 'Нужно войти заново'
  if (status === 403) return 'У вас недостаточно прав для выполнения этого действия'
  if (status === 404) return 'Ничего не найдено'
  if (status === 409) return 'Такие данные уже есть'
  if (status === 0 || status === 502 || status === 503) {
    return 'Не удалось связаться с сервером. Проверь, что API запущен'
  }
  return 'Ошибка на сервере. Попробуй ещё раз'
}

function redirectToLogin() {
  if (!window.location.pathname.startsWith('/login')) {
    window.location.assign('/login')
  }
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const auth = readAuth()
  const token = auth?.token ?? null
  const isAuthRequest = endpoint.startsWith('/auth/')

  if (token && isTokenExpired(token) && !isAuthRequest) {
    clearAuth()
    redirectToLogin()
    throw new ApiError(401, null, 'Сессия истекла, войди снова')
  }

  const headers = new Headers(options.headers)

  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token && !isAuthRequest) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    })
  } catch {
    throw new ApiError(0, null, messageFrom(0, null, endpoint))
  }

  if (response.status === 401 && !isAuthRequest) {
    clearAuth()
    redirectToLogin()
  }

  if (response.headers.get('Content-Type')?.includes('text/html')) {
    throw new ApiError(502, null, messageFrom(502, null, endpoint))
  }
  const text = await response.text()
  let data: unknown = null

  if (text) {
    try {
      data = JSON.parse(text) as unknown
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, data, messageFrom(response.status, data, endpoint))
  }

  return data as T
}

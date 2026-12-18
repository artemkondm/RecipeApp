import type { AuthResponse } from '../types/auth.ts'

const STORAGE_KEY = 'auth'

export function isTokenExpired(token: string) {
  try {
    const part = token.split('.')[1]
    if (!part) return false

    const normalized = part.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(normalized)) as { exp?: number }

    if (!payload.exp) return false
    return Date.now() >= payload.exp * 1000
  } catch {
    return false
  }
}

export function readAuth(): AuthResponse | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  try {
    const data = JSON.parse(raw) as AuthResponse

    if (!data || typeof data.token !== 'string' || !data.token) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    if (isTokenExpired(data.token)) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    return data
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function saveAuth(data: AuthResponse) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function clearAuth() {
  localStorage.removeItem(STORAGE_KEY)
}

import { ApiError } from '../api/http.ts'

export function errorText(error: unknown, fallback: string) {
  if (error instanceof ApiError && error.message) return error.message
  return fallback
}

export function isNotReady(error: unknown) {
  return error instanceof ApiError && (error.status === 404 || error.status === 405)
}

export function fieldErrors(error: unknown) {
  const result: Record<string, string> = {}

  if (!(error instanceof ApiError) || !error.data || typeof error.data !== 'object') {
    return result
  }

  const errors = (error.data as { errors?: unknown }).errors
  if (!errors || typeof errors !== 'object') return result

  for (const [key, value] of Object.entries(errors)) {
    const text = Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '')
    if (!text) continue
    const field = key.charAt(0).toLowerCase() + key.slice(1)
    result[field] = text
  }

  return result
}

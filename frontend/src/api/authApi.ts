import { apiRequest } from './http.ts'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/auth.ts'

export function register(data: RegisterRequest) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function login(data: LoginRequest) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

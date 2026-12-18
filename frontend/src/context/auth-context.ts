import { createContext } from 'react'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/auth.ts'

export type AuthContextValue = {
  user: AuthResponse | null
  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

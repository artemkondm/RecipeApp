import { useState, type ReactNode } from 'react'
import { AuthContext } from './auth-context.ts'
import { login as loginRequest, register as registerRequest } from '../api/authApi.ts'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/auth.ts'
import { clearAuth, readAuth, saveAuth } from '../utils/authStorage.ts'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => readAuth())

  async function login(data: LoginRequest) {
    const response = await loginRequest(data)
    saveAuth(response)
    setUser(response)
  }

  async function register(data: RegisterRequest) {
    const response = await registerRequest(data)
    saveAuth(response)
    setUser(response)
  }

  function logout() {
    clearAuth()
    // Полная перезагрузка, чтобы защищённая страница не успела увести на /login.
    window.location.assign('/')
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

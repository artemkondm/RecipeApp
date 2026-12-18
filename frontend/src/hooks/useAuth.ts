import { useContext } from 'react'
import { AuthContext } from '../context/auth-context.ts'

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth нужно вызывать внутри AuthProvider')
  return value
}

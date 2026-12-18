import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.ts'
import { isAdmin } from '../utils/access.ts'

export function ProtectedRoute({
  admin = false,
  children,
}: {
  admin?: boolean
  children: ReactNode
}) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (admin && !isAdmin(user)) {
    return <p>Админка доступна только пользователю с ролью администратора.</p>
  }

  return children
}

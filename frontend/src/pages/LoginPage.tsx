import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.ts'
import { errorText } from '../utils/errors.ts'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const from = (location.state as { from?: string } | null)?.from
  const target = from && from.startsWith('/') && !from.startsWith('//') ? from : '/'

  if (user) return <Navigate to={target} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !email.includes('@')) {
      setError('Введи почту')
      return
    }

    if (!password) {
      setError('Введи пароль')
      return
    }

    setSubmitting(true)

    try {
      await login({ email: email.trim(), password })
      navigate(target)
    } catch (reason) {
      setError(errorText(reason, 'Не получилось войти'))
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mx-auto max-w-md border border-base-300 bg-base-100 px-4 py-5">
      <h1 className="mb-4 text-2xl font-bold">Вход</h1>

      {error && (
        <div role="alert" className="alert alert-error mb-4">
          <span>{error}</span>
        </div>
      )}

      <label className="mb-3 block">
        <span className="mb-1 block text-sm">Почта</span>
        <input
          className="input w-full"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>

      <label className="mb-4 block">
        <span className="mb-1 block text-sm">Пароль</span>
        <input
          className="input w-full"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>

      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? 'Вхожу...' : 'Войти'}
      </button>

      <p className="mt-4 text-sm">
        Нет аккаунта?{' '}
        <Link to="/register" className="text-primary hover:underline">
          Регистрация
        </Link>
      </p>
    </form>
  )
}

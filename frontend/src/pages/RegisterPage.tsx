import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/http.ts'
import { useAuth } from '../hooks/useAuth.ts'
import { errorText } from '../utils/errors.ts'

const MIN_PASSWORD_LENGTH = 8

export function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!name.trim() || name.trim().length > 100) {
      setError('Имя нужно, и оно не длиннее 100 символов')
      return
    }

    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      setError('Похоже, почта написана с ошибкой')
      return
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Пароль должен содержать не менее ${MIN_PASSWORD_LENGTH} символов`)
      return
    }

    setSubmitting(true)

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      })
      navigate('/')
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 409) {
        setError('Пользователь с такой почтой уже есть')
      } else {
        setError(errorText(reason, 'Не получилось зарегистрироваться'))
      }
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mx-auto max-w-md border border-base-300 bg-base-100 px-4 py-5">
      <h1 className="mb-4 text-2xl font-bold">Регистрация</h1>

      {error && (
        <div role="alert" className="alert alert-error mb-4">
          <span>{error}</span>
        </div>
      )}

      <label className="mb-3 block">
        <span className="mb-1 block text-sm">Имя</span>
        <input
          className="input w-full"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>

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
        <span className="mb-1 block text-sm">Пароль (минимум {MIN_PASSWORD_LENGTH} символов)</span>
        <input
          className="input w-full"
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>

      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? 'Создаю...' : 'Создать аккаунт'}
      </button>

      <p className="mt-4 text-sm">
        Уже есть аккаунт?{' '}
        <Link to="/login" className="text-primary hover:underline">
          Войти
        </Link>
      </p>
    </form>
  )
}

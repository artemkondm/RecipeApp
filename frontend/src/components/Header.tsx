import { useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.ts'
import { isAdmin } from '../utils/access.ts'

function MenuLink({
  to,
  end,
  onClick,
  children,
}: {
  to: string
  end?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `text-sm hover:underline ${isActive ? 'underline underline-offset-4' : ''}`
      }
    >
      {children}
    </NavLink>
  )
}

export function Header() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="bg-neutral text-neutral-content">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 px-4 py-3">
        <NavLink to="/" end onClick={close} className="mr-auto flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-field bg-primary text-sm font-bold text-primary-content">
            ДК
          </span>
          <span className="font-semibold">Домашняя кухня</span>
        </NavLink>

        <button
          type="button"
          className="border border-neutral-content/40 px-2 py-1 text-sm lg:hidden"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Закрыть' : 'Меню'}
        </button>

        <nav
          className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-2 py-2 lg:flex lg:w-auto lg:flex-row lg:flex-wrap lg:items-center lg:gap-4 lg:py-0`}
        >
          <MenuLink to="/" end onClick={close}>
            Главная
          </MenuLink>
          <MenuLink to="/recipes" end onClick={close}>
            Каталог
          </MenuLink>

          {user ? (
            <>
              <MenuLink to="/recipes/new" onClick={close}>
                Новый рецепт
              </MenuLink>
              <MenuLink to="/favorites" onClick={close}>
                Избранное
              </MenuLink>
              <MenuLink to="/profile" onClick={close}>
                Кабинет
              </MenuLink>
              {isAdmin(user) && (
                <MenuLink to="/admin" onClick={close}>
                  Админка
                </MenuLink>
              )}
              <span className="text-sm text-neutral-content/75">{user.name}</span>
              <button
                type="button"
                className="text-left text-sm underline"
                onClick={logout}
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <MenuLink to="/login" onClick={close}>
                Войти
              </MenuLink>
              <MenuLink to="/register" onClick={close}>
                Регистрация
              </MenuLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

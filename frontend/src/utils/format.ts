export function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('ru-RU')
}

export function formatMinutes(minutes: number) {
  if (!Number.isFinite(minutes)) return ''
  if (minutes < 60) return `${minutes} мин`

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (rest === 0) return `${hours} ч`
  return `${hours} ч ${rest} мин`
}

export function formatServings(count: number) {
  const n = Math.abs(count) % 100
  const last = n % 10

  if (n > 10 && n < 20) return `${count} порций`
  if (last > 1 && last < 5) return `${count} порции`
  if (last === 1) return `${count} порция`
  return `${count} порций`
}

export function roleLabel(role: string) {
  if (role.toLowerCase() === 'admin') return 'Администратор'
  if (role.toLowerCase() === 'user') return 'Пользователь'
  return role
}

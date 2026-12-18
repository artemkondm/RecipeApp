export interface AdminUser {
  id: number
  name: string
  email: string
  role: string
  dateRegistered?: string
  isBlocked?: boolean
  blocked?: boolean
}

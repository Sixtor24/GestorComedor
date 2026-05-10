export type UserRole = 'admin' | 'supervisor'

export interface User {
  id: string
  username: string
  password: string
  role: UserRole
  name: string
  avatarUrl: string
}

export interface AuthenticatedUser {
  id: string
  username: string
  role: UserRole
  name: string
  avatarUrl: string
}

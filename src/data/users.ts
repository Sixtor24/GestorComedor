import { User } from '@/domain/models/user'

export const users: User[] = [
  {
    id: '1',
    username: 'admin',
    password: 'admin',
    role: 'admin',
    name: 'Carlos Administrador',
    avatarUrl: '/placeholder-avatar.png',
  },
  {
    id: '2',
    username: 'supervisor',
    password: 'supervisor',
    role: 'supervisor',
    name: 'María Supervisora',
    avatarUrl: '/placeholder-avatar.png',
  },
]

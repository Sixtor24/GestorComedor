import { Usuario } from '@/domain/models/usuario'

export interface MockUsuario extends Usuario {
  contrasena: string
}

export const usuarios: MockUsuario[] = [
  {
    idUsuario: 1,
    nombreUsuario: 'admin',
    email: 'admin@comedor.local',
    contrasena: 'admin',
    estado: 'activo',
    rol: 'admin',
    fechaCreacion: '2024-01-15T10:00:00',
    idPersonal: 1,
  },
  {
    idUsuario: 2,
    nombreUsuario: 'supervisor',
    email: 'supervisor@comedor.local',
    contrasena: 'supervisor',
    estado: 'activo',
    rol: 'supervisor',
    fechaCreacion: '2024-02-01T09:00:00',
    ultimoAcceso: '2024-06-01T08:30:00',
    idPersonal: 6,
  },
]

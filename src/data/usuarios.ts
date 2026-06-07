import { Usuario } from '@/domain/models/usuario'

export const usuarios: Usuario[] = [
  {
    idUsuario: 1,
    nombreUsuario: 'admin',
    contrasena: 'admin',
    estado: 'activo',
    rol: 'admin',
    fechaCreacion: '2024-01-15T10:00:00',
    idPersonal: 1,
  },
  {
    idUsuario: 2,
    nombreUsuario: 'supervisor',
    contrasena: 'supervisor',
    estado: 'activo',
    rol: 'supervisor',
    fechaCreacion: '2024-02-01T09:00:00',
    ultimoAcceso: '2024-06-01T08:30:00',
    idPersonal: 6,
  },
]

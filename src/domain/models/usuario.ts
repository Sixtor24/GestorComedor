import { EstadoEntidad } from './personal'

export type Rol = 'admin' | 'supervisor'

export interface Usuario {
  idUsuario: number
  nombreUsuario: string
  email?: string
  authUserId?: string
  estado: EstadoEntidad
  rol: Rol
  fechaCreacion: string
  ultimoAcceso?: string
  idPersonal?: number
}

export interface UsuarioSesion {
  idUsuario: number
  nombreUsuario: string
  email?: string
  rol: Rol
  nombresApellidos: string
  idPersonal?: number
}

import { EstadoEntidad } from './personal'

export type Rol = 'admin' | 'supervisor'

export interface Usuario {
  idUsuario: number
  nombreUsuario: string
  contrasena: string
  estado: EstadoEntidad
  rol: Rol
  fechaCreacion: string
  ultimoAcceso?: string
  idPersonal?: number
}

export interface UsuarioSesion {
  idUsuario: number
  nombreUsuario: string
  rol: Rol
  nombresApellidos: string
  idPersonal?: number
}

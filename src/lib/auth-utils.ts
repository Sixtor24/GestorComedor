import { Rol, UsuarioSesion } from '@/domain/models/usuario'

/** Formato persistido antes de la migración ER */
type LegacyUsuarioSesion = {
  id?: string | number
  idUsuario?: number
  username?: string
  nombreUsuario?: string
  role?: Rol
  rol?: Rol
  name?: string
  nombresApellidos?: string
  personalId?: string | number
  idPersonal?: number
}

export function normalizeUsuarioSesion(
  raw: LegacyUsuarioSesion | UsuarioSesion | null | undefined
): UsuarioSesion | null {
  if (!raw) return null

  const legacy = raw as LegacyUsuarioSesion
  const rol = legacy.rol ?? legacy.role
  const nombreUsuario = legacy.nombreUsuario ?? legacy.username
  if (!rol || !nombreUsuario) return null

  const idFromLegacy =
    legacy.idUsuario ??
    (typeof legacy.id === 'number' ? legacy.id : legacy.id ? Number(legacy.id) : undefined)

  const idPersonalFromLegacy =
    legacy.idPersonal ??
    (legacy.personalId !== undefined ? Number(legacy.personalId) : undefined)

  return {
    idUsuario: idFromLegacy && !Number.isNaN(idFromLegacy) ? idFromLegacy : 0,
    nombreUsuario,
    rol,
    nombresApellidos: legacy.nombresApellidos ?? legacy.name ?? nombreUsuario,
    idPersonal:
      idPersonalFromLegacy !== undefined && !Number.isNaN(idPersonalFromLegacy)
        ? idPersonalFromLegacy
        : undefined,
  }
}

export function getUsuarioDisplayName(user: UsuarioSesion): string {
  return user.nombresApellidos || user.nombreUsuario || 'Usuario'
}

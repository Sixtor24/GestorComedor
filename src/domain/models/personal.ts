export type TipoPersonal = 'empresa' | 'comedor'
export type TipoDocumento = 'V' | 'E' | 'J' | 'G'
export type EstadoEntidad = 'activo' | 'inactivo'

export interface Personal {
  idPersonal: number
  nombresApellidos: string
  tipoDocumento: TipoDocumento
  numeroDocumento: number
  tipoPersonal: TipoPersonal
  cargo: string
  estado: EstadoEntidad
  fechaIngreso: string
}

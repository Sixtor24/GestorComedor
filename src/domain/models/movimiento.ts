export type TipoMovimiento = 'entrada' | 'salida' | 'ajuste'

export interface Movimiento {
  idMovimiento: number
  idUsuario: number
  tipoMovimiento: TipoMovimiento
  cantidad: number
  stockNuevo: number
  stockAnterior: number
  motivo: string
  fechaMovimiento: string
  /** Campo de aplicación para vincular movimiento ↔ materia prima */
  idMateriaPrima?: number
}

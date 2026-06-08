export type TipoItem = 'material' | 'alimento'

export interface MateriaPrima {
  idMateriaPrima: number
  nombre: string
  codigo: number
  descripcion: string
  categoria: string
  tipoItem?: TipoItem
  fechaVencimiento: string
  requiereRefrigeracion: boolean
  idMovimiento?: number
}

/** Vista de aplicación: stock derivado del último movimiento */
export interface MateriaPrimaInventario extends MateriaPrima {
  stockActual: number
  stockMinimo: number
}

export type EstadoStock = 'ok' | 'bajo' | 'critico'

export function getEstadoStock(actual: number, minimo: number): EstadoStock {
  if (actual <= minimo * 0.25) return 'critico'
  if (actual <= minimo) return 'bajo'
  return 'ok'
}

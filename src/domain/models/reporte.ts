export type TipoReporte = 'diario' | 'semanal' | 'mensual'

export interface Reporte {
  idReporte: number
  idUsuario: number
  tipoReporte: TipoReporte
  fechaInicio: string
  fechaFin: string
  totalComidas: number
  idRegistro?: number
}

/** Resumen calculado para exportación (vista, no tabla persistida obligatoria) */
export interface ResumenReporte {
  tipoReporte: TipoReporte
  fechaInicio: string
  fechaFin: string
  totalComidas: number
  desayunos: number
  almuerzos: number
  meriendas: number
  cenas: number
  generadoEn: string
  idUsuario?: number
}

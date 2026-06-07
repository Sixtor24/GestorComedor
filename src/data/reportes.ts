import { Reporte } from '@/domain/models/reporte'

export const reportes: Reporte[] = [
  {
    idReporte: 1,
    idUsuario: 2,
    tipoReporte: 'diario',
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: new Date().toISOString().split('T')[0],
    totalComidas: 127,
    idRegistro: 1,
  },
]

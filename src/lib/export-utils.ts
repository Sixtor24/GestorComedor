import { ResumenReporte, TipoReporte } from '@/domain/models/reporte'
import { RegistroEnriquecido } from '@/lib/er-helpers'
import { buildResumenReporte } from '@/lib/report-utils'

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function escapeCsv(value: string | number): string {
  const text = String(value)
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function exportRegistrosCsv(
  registros: RegistroEnriquecido[],
  filename = 'registros-comida.csv'
) {
  const headers = [
    'Fecha',
    'Tipo comida',
    'Menú',
    'Departamento',
    'Cantidad',
    'ID registro',
    'ID menú',
    'ID horario',
    'ID personal',
  ]

  const rows = registros.map((registro) =>
    [
      registro.fecha,
      registro.tipoComida,
      registro.nombreMenu,
      registro.departamentoPersonal,
      registro.cantidad,
      registro.idRegistro,
      registro.idMenu,
      registro.idHorario,
      registro.idPersonal,
    ]
      .map(escapeCsv)
      .join(',')
  )

  downloadFile(filename, [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8')
}

export function exportResumenReporteCsv(
  registros: RegistroEnriquecido[],
  tipoReporte: TipoReporte,
  idUsuario?: number
) {
  const resumen = buildResumenReporte(registros, tipoReporte, new Date(), idUsuario)
  const rows = [
    ['Tipo reporte', resumen.tipoReporte],
    ['Fecha inicio', resumen.fechaInicio],
    ['Fecha fin', resumen.fechaFin],
    ['Total comidas', resumen.totalComidas],
    ['Desayunos', resumen.desayunos],
    ['Almuerzos', resumen.almuerzos],
    ['Meriendas', resumen.meriendas],
    ['Cenas', resumen.cenas],
    ['Generado en', resumen.generadoEn],
  ].map(([label, value]) => `${escapeCsv(label)},${escapeCsv(value)}`)

  downloadFile(
    `reporte-${resumen.tipoReporte}.csv`,
    ['Campo,Valor', ...rows].join('\n'),
    'text/csv;charset=utf-8'
  )
}

/** @deprecated usar exportResumenReporteCsv */
export const exportReportSummaryCsv = exportResumenReporteCsv

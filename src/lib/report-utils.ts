import { Menu } from '@/domain/models/menu'
import { HorarioServicio } from '@/domain/models/horario-servicio'
import { RegistroComida } from '@/domain/models/registro-comida'
import { ResumenReporte, TipoReporte } from '@/domain/models/reporte'
import { TipoComida, TIPOS_COMIDA } from '@/domain/models/tipo-comida'
import { enrichRegistros, RegistroEnriquecido } from '@/lib/er-helpers'

function toDateString(date: Date): string {
  return date.toISOString().split('T')[0]
}

function startOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function toRegistrosEnriquecidos(
  registros: RegistroComida[],
  menus: Menu[],
  horarios: HorarioServicio[]
): RegistroEnriquecido[] {
  return enrichRegistros(registros, menus, horarios)
}

export function filterRegistrosByDateRange(
  registros: RegistroEnriquecido[],
  startDate: string,
  endDate: string
): RegistroEnriquecido[] {
  return registros.filter((r) => r.fecha >= startDate && r.fecha <= endDate)
}

export function sumCantidad(registros: RegistroEnriquecido[]): number {
  return registros.reduce((sum, r) => sum + r.cantidad, 0)
}

export function getWeeklyServed(
  registros: RegistroEnriquecido[],
  referenceDate = new Date()
): number[] {
  const weekStart = startOfWeek(referenceDate)
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(weekStart)
    day.setDate(weekStart.getDate() + index)
    const date = toDateString(day)
    return sumCantidad(registros.filter((r) => r.fecha === date))
  })
}

export function getMonthlyTotal(
  registros: RegistroEnriquecido[],
  referenceDate = new Date()
): number {
  const year = referenceDate.getFullYear()
  const month = referenceDate.getMonth()
  const start = toDateString(new Date(year, month, 1))
  const end = toDateString(new Date(year, month + 1, 0))
  return sumCantidad(filterRegistrosByDateRange(registros, start, end))
}

export function getYesterdayServed(
  registros: RegistroEnriquecido[],
  referenceDate = new Date()
): number {
  const yesterday = new Date(referenceDate)
  yesterday.setDate(referenceDate.getDate() - 1)
  const date = toDateString(yesterday)
  return sumCantidad(registros.filter((r) => r.fecha === date))
}

export function getPreviousWeekTotal(
  registros: RegistroEnriquecido[],
  referenceDate = new Date()
): number {
  const weekStart = startOfWeek(referenceDate)
  const prevWeekEnd = new Date(weekStart)
  prevWeekEnd.setDate(weekStart.getDate() - 1)
  const prevWeekStart = new Date(prevWeekEnd)
  prevWeekStart.setDate(prevWeekEnd.getDate() - 6)
  return sumCantidad(
    filterRegistrosByDateRange(
      registros,
      toDateString(prevWeekStart),
      toDateString(prevWeekEnd)
    )
  )
}

export function getPreviousMonthTotal(
  registros: RegistroEnriquecido[],
  referenceDate = new Date()
): number {
  const year = referenceDate.getFullYear()
  const month = referenceDate.getMonth()
  const start = toDateString(new Date(year, month - 1, 1))
  const end = toDateString(new Date(year, month, 0))
  return sumCantidad(filterRegistrosByDateRange(registros, start, end))
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null
  return Math.round(((current - previous) / previous) * 100)
}

export function buildResumenReporte(
  registros: RegistroEnriquecido[],
  tipoReporte: TipoReporte,
  referenceDate = new Date(),
  idUsuario?: number
): ResumenReporte {
  const today = toDateString(referenceDate)
  let fechaInicio = today
  let fechaFin = today

  if (tipoReporte === 'semanal') {
    const weekStart = startOfWeek(referenceDate)
    fechaInicio = toDateString(weekStart)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)
    fechaFin = toDateString(weekEnd)
  }

  if (tipoReporte === 'mensual') {
    const year = referenceDate.getFullYear()
    const month = referenceDate.getMonth()
    fechaInicio = toDateString(new Date(year, month, 1))
    fechaFin = toDateString(new Date(year, month + 1, 0))
  }

  const scoped = filterRegistrosByDateRange(registros, fechaInicio, fechaFin)
  const byTipo = (tipoComida: TipoComida) =>
    sumCantidad(scoped.filter((r) => r.tipoComida === tipoComida))

  return {
    tipoReporte,
    fechaInicio,
    fechaFin,
    totalComidas: sumCantidad(scoped),
    desayunos: byTipo('desayuno'),
    almuerzos: byTipo('almuerzo'),
    meriendas: byTipo('merienda'),
    cenas: byTipo('cena'),
    generadoEn: new Date().toISOString(),
    idUsuario,
  }
}

export const WEEK_DAY_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const
export const ESTIMATED_DAILY_CAPACITY = 200
export { TIPOS_COMIDA }

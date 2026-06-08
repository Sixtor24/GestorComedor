import { DetalleMenu } from '@/domain/models/detalle-menu'
import { MateriaPrima, MateriaPrimaInventario } from '@/domain/models/materia-prima'
import { Menu } from '@/domain/models/menu'
import { Movimiento } from '@/domain/models/movimiento'
import { Personal, TipoDocumento } from '@/domain/models/personal'
import { RegistroComida } from '@/domain/models/registro-comida'
import { HorarioServicio } from '@/domain/models/horario-servicio'
import { TipoComida } from '@/domain/models/tipo-comida'
import { TipoMovimiento } from '@/domain/models/movimiento'

export function platosFromDescripcion(descripcion: string): string[] {
  return descripcion.split('\n').map((line) => line.trim()).filter(Boolean)
}

export function descripcionFromPlatos(platos: string[]): string {
  return platos.map((p) => p.trim()).filter(Boolean).join('\n')
}

export function parseDocumento(cedula: string): { tipoDocumento: TipoDocumento; numeroDocumento: number } {
  const match = cedula.match(/^([VEJG])-?(\d+)$/i)
  if (match) {
    return {
      tipoDocumento: match[1].toUpperCase() as TipoDocumento,
      numeroDocumento: Number(match[2]),
    }
  }
  return { tipoDocumento: 'V', numeroDocumento: Number(cedula.replace(/\D/g, '')) || 0 }
}

export function formatDocumento(tipoDocumento: TipoDocumento, numeroDocumento: number): string {
  return `${tipoDocumento}-${numeroDocumento}`
}

export function getStockFromMovimiento(
  movimientos: Movimiento[],
  materia: MateriaPrima
): number {
  if (materia.idMovimiento) {
    const last = movimientos.find((m) => m.idMovimiento === materia.idMovimiento)
    if (last) return last.stockNuevo
  }
  const linked = movimientos.filter((m) => m.idMateriaPrima === materia.idMateriaPrima)
  return linked[0]?.stockNuevo ?? 0
}

export function buildInventario(
  materias: MateriaPrima[],
  movimientos: Movimiento[],
  umbrales: Record<number, number>
): MateriaPrimaInventario[] {
  return materias.map((materia) => ({
    ...materia,
    stockActual: getStockFromMovimiento(movimientos, materia),
    stockMinimo: umbrales[materia.idMateriaPrima] ?? 0,
  }))
}

export function getMenuConsumption(
  detalles: DetalleMenu[],
  idMenu: number,
  porciones: number
): Array<{ idMateriaPrima: number; cantidad: number; unidadMedida: string }> {
  if (porciones <= 0) return []
  return detalles
    .filter((d) => d.idMenu === idMenu)
    .map((d) => ({
      idMateriaPrima: d.idMateriaPrima,
      cantidad: roundQuantity(d.cantidadPorcion * porciones),
      unidadMedida: d.unidadMedida,
    }))
    .filter((line) => line.cantidad > 0)
}

export function roundQuantity(value: number): number {
  return Math.round(value * 1000) / 1000
}

export function applyStockDelta(
  stockActual: number,
  delta: number,
  tipo: TipoMovimiento
): { stockAnterior: number; stockNuevo: number; cantidad: number } {
  const stockAnterior = stockActual
  const signedDelta = tipo === 'salida' ? -delta : delta
  const stockNuevo = roundQuantity(Math.max(0, stockAnterior + signedDelta))
  return {
    stockAnterior,
    stockNuevo,
    cantidad: roundQuantity(Math.abs(signedDelta)),
  }
}

export interface RegistroEnriquecido extends RegistroComida {
  fecha: string
  tipoComida: TipoComida
  nombreMenu: string
}

export function enrichRegistros(
  registros: RegistroComida[],
  menus: Menu[],
  horarios: HorarioServicio[]
): RegistroEnriquecido[] {
  return registros.map((registro) => {
    const menu = menus.find((m) => m.idMenu === registro.idMenu)
    const horario = horarios.find((h) => h.idHorario === registro.idHorario)
    return {
      ...registro,
      fecha: registro.fechaRegistro ?? menu?.fechaCreacion ?? '',
      tipoComida: horario?.tipoComida ?? menu?.tipoComida ?? 'almuerzo',
      nombreMenu: menu?.nombre ?? '',
    }
  })
}

export function findPersonalNombre(personal: Personal[], idPersonal: number): string {
  return personal.find((p) => p.idPersonal === idPersonal)?.nombresApellidos ?? '—'
}

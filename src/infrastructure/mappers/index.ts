import { Personal } from '@/domain/models/personal'
import { Usuario } from '@/domain/models/usuario'
import { MateriaPrima, MateriaPrimaInventario } from '@/domain/models/materia-prima'
import { Menu } from '@/domain/models/menu'
import { DetalleMenu } from '@/domain/models/detalle-menu'
import { HorarioServicio } from '@/domain/models/horario-servicio'
import { RegistroComida } from '@/domain/models/registro-comida'
import { Movimiento } from '@/domain/models/movimiento'
import { Reporte } from '@/domain/models/reporte'
import type { Database } from '@/lib/supabase/database.types'

type PersonalRow = Database['public']['Tables']['personal']['Row']
type UsuarioRow = Database['public']['Tables']['usuario']['Row']
type MateriaRow = Database['public']['Tables']['materia_prima']['Row']
type InventarioRow = Database['public']['Views']['v_inventario_materia_prima']['Row']
type MenuRow = Database['public']['Tables']['menu']['Row']
type DetalleRow = Database['public']['Tables']['detalle_menu']['Row']
type HorarioRow = Database['public']['Tables']['horario_servicio']['Row']
type MovimientoRow = Database['public']['Tables']['movimiento']['Row']
type RegistroRow = Database['public']['Tables']['registro_comida']['Row']
type ReporteRow = Database['public']['Tables']['reporte']['Row']

export function mapPersonal(row: PersonalRow): Personal {
  return {
    idPersonal: row.id_personal,
    nombresApellidos: row.nombres_apellidos,
    tipoDocumento: row.tipo_documento,
    numeroDocumento: row.numero_documento,
    tipoPersonal: row.tipo_personal,
    cargo: row.cargo,
    estado: row.estado,
    fechaIngreso: row.fecha_ingreso,
  }
}

export function mapPersonalToDb(data: Partial<Personal>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (data.nombresApellidos !== undefined) out.nombres_apellidos = data.nombresApellidos
  if (data.tipoDocumento !== undefined) out.tipo_documento = data.tipoDocumento
  if (data.numeroDocumento !== undefined) out.numero_documento = data.numeroDocumento
  if (data.tipoPersonal !== undefined) out.tipo_personal = data.tipoPersonal
  if (data.cargo !== undefined) out.cargo = data.cargo
  if (data.estado !== undefined) out.estado = data.estado
  if (data.fechaIngreso !== undefined) out.fecha_ingreso = data.fechaIngreso
  return out
}

export function mapUsuario(row: UsuarioRow): Usuario {
  return {
    idUsuario: row.id_usuario,
    nombreUsuario: row.nombre_usuario,
    email: row.email ?? undefined,
    authUserId: row.auth_user_id ?? undefined,
    estado: row.estado,
    rol: row.rol,
    fechaCreacion: row.fecha_creacion,
    ultimoAcceso: row.ultimo_acceso ?? undefined,
    idPersonal: row.id_personal ?? undefined,
  }
}

export function mapMateriaPrima(row: MateriaRow): MateriaPrima {
  return {
    idMateriaPrima: row.id_materia_prima,
    nombre: row.nombre,
    codigo: row.codigo,
    descripcion: row.descripcion,
    categoria: row.categoria,
    tipoItem: row.tipo_item,
    fechaVencimiento: row.fecha_vencimiento,
    requiereRefrigeracion: row.requiere_refrigeracion,
    idMovimiento: row.id_movimiento ?? undefined,
  }
}

export function mapInventario(row: InventarioRow): MateriaPrimaInventario {
  return {
    idMateriaPrima: row.id_materia_prima,
    nombre: row.nombre,
    codigo: row.codigo,
    descripcion: row.descripcion,
    categoria: row.categoria,
    tipoItem: row.tipo_item,
    fechaVencimiento: row.fecha_vencimiento,
    requiereRefrigeracion: row.requiere_refrigeracion,
    idMovimiento: row.id_movimiento ?? undefined,
    stockActual: row.stock_actual,
    stockMinimo: row.stock_minimo,
  }
}

export function mapMateriaToDb(
  data: Partial<MateriaPrima> & { stockMinimo?: number }
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (data.nombre !== undefined) out.nombre = data.nombre
  if (data.codigo !== undefined) out.codigo = data.codigo
  if (data.descripcion !== undefined) out.descripcion = data.descripcion
  if (data.categoria !== undefined) out.categoria = data.categoria
  if (data.tipoItem !== undefined) out.tipo_item = data.tipoItem
  if (data.fechaVencimiento !== undefined) out.fecha_vencimiento = data.fechaVencimiento
  if (data.requiereRefrigeracion !== undefined) out.requiere_refrigeracion = data.requiereRefrigeracion
  if (data.stockMinimo !== undefined) out.stock_minimo = data.stockMinimo
  return out
}

export function mapMenu(row: MenuRow): Menu {
  return {
    idMenu: row.id_menu,
    idUsuario: row.id_usuario,
    nombre: row.nombre,
    descripcion: row.descripcion,
    tipoComida: row.tipo_comida,
    estado: row.estado,
    fechaCreacion: row.fecha_creacion,
  }
}

export function mapMenuToDb(data: Partial<Menu>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (data.idUsuario !== undefined) out.id_usuario = data.idUsuario
  if (data.nombre !== undefined) out.nombre = data.nombre
  if (data.descripcion !== undefined) out.descripcion = data.descripcion
  if (data.tipoComida !== undefined) out.tipo_comida = data.tipoComida
  if (data.estado !== undefined) out.estado = data.estado
  if (data.fechaCreacion !== undefined) out.fecha_creacion = data.fechaCreacion
  return out
}

export function mapDetalleMenu(row: DetalleRow): DetalleMenu {
  return {
    idDetalleMenu: row.id_detalle_menu,
    idMenu: row.id_menu,
    idMateriaPrima: row.id_materia_prima,
    unidadMedida: row.unidad_medida,
    cantidadPorcion: row.cantidad_porcion,
  }
}

export function mapHorario(row: HorarioRow): HorarioServicio {
  return {
    idHorario: row.id_horario,
    nombreHorario: row.nombre_horario,
    tipoComida: row.tipo_comida,
    diasSemana: row.dias_semana,
    horaInicio: row.hora_inicio,
    horaFin: row.hora_fin,
    estado: row.estado,
  }
}

export function mapHorarioToDb(data: Partial<HorarioServicio>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (data.nombreHorario !== undefined) out.nombre_horario = data.nombreHorario
  if (data.tipoComida !== undefined) out.tipo_comida = data.tipoComida
  if (data.diasSemana !== undefined) out.dias_semana = data.diasSemana
  if (data.horaInicio !== undefined) out.hora_inicio = data.horaInicio
  if (data.horaFin !== undefined) out.hora_fin = data.horaFin
  if (data.estado !== undefined) out.estado = data.estado
  return out
}

export function mapMovimiento(row: MovimientoRow): Movimiento {
  return {
    idMovimiento: row.id_movimiento,
    idUsuario: row.id_usuario,
    idMateriaPrima: row.id_materia_prima,
    tipoMovimiento: row.tipo_movimiento,
    cantidad: row.cantidad,
    stockAnterior: row.stock_anterior,
    stockNuevo: row.stock_nuevo,
    motivo: row.motivo,
    fechaMovimiento: row.fecha_movimiento,
  }
}

export function mapRegistroComida(row: RegistroRow): RegistroComida {
  return {
    idRegistro: row.id_registro,
    idMenu: row.id_menu,
    idPersonal: row.id_personal,
    departamentoPersonal: row.departamento_personal,
    cantidad: row.cantidad,
    idHorario: row.id_horario,
    fechaRegistro: row.fecha_registro,
  }
}

export function mapReporte(row: ReporteRow): Reporte {
  return {
    idReporte: row.id_reporte,
    idUsuario: row.id_usuario,
    tipoReporte: row.tipo_reporte as Reporte['tipoReporte'],
    fechaInicio: row.fecha_inicio,
    fechaFin: row.fecha_fin,
    totalComidas: row.total_comidas,
    idRegistro: row.id_registro ?? undefined,
  }
}

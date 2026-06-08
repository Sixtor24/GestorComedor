import { supabase } from '@/lib/supabase/client'
import { Personal } from '@/domain/models/personal'
import { Usuario, UsuarioSesion } from '@/domain/models/usuario'
import { MateriaPrimaInventario } from '@/domain/models/materia-prima'
import { Menu } from '@/domain/models/menu'
import { DetalleMenu } from '@/domain/models/detalle-menu'
import { HorarioServicio } from '@/domain/models/horario-servicio'
import { RegistroComida } from '@/domain/models/registro-comida'
import { Movimiento } from '@/domain/models/movimiento'
import { Reporte } from '@/domain/models/reporte'
import {
  mapPersonal,
  mapPersonalToDb,
  mapUsuario,
  mapInventario,
  mapMateriaToDb,
  mapMenu,
  mapMenuToDb,
  mapDetalleMenu,
  mapHorario,
  mapHorarioToDb,
  mapMovimiento,
  mapRegistroComida,
  mapReporte,
} from '@/infrastructure/mappers'
import { applyStockDelta } from '@/lib/er-helpers'
import type { MenuUpdateResult } from './mock-api'

async function getStockActual(idMateriaPrima: number): Promise<number> {
  const { data } = await supabase
    .from('v_inventario_materia_prima')
    .select('stock_actual')
    .eq('id_materia_prima', idMateriaPrima)
    .single()
  return data?.stock_actual ?? 0
}

export const supabaseApi = {
  async login(_nombreUsuario: string, _contrasena: string): Promise<UsuarioSesion | null> {
    throw new Error('Use supabase.auth.signInWithPassword desde login.tsx')
  },

  async fetchUsuarioSesion(authUserId: string): Promise<UsuarioSesion | null> {
    const { data: usuario, error } = await supabase
      .from('usuario')
      .select('*, personal(nombres_apellidos)')
      .eq('auth_user_id', authUserId)
      .eq('estado', 'activo')
      .single()

    if (error || !usuario) return null

    const row = usuario as Record<string, unknown>
    const personal = row.personal as { nombres_apellidos: string } | null

    return {
      idUsuario: row.id_usuario as number,
      nombreUsuario: row.nombre_usuario as string,
      email: (row.email as string) ?? undefined,
      rol: row.rol as UsuarioSesion['rol'],
      nombresApellidos: personal?.nombres_apellidos ?? (row.nombre_usuario as string),
      idPersonal: (row.id_personal as number) ?? undefined,
    }
  },

  async updateUltimoAcceso(idUsuario: number): Promise<void> {
    const today = new Date().toISOString().split('T')[0]
    await supabase.from('usuario').update({ ultimo_acceso: today }).eq('id_usuario', idUsuario)
  },

  async getUsuarios(): Promise<Usuario[]> {
    const { data, error } = await supabase
      .from('usuario')
      .select('*')
      .order('id_usuario')
    if (error) throw error
    return (data ?? []).map(mapUsuario)
  },

  async updateUsuario(idUsuario: number, data: Partial<Usuario>): Promise<Usuario> {
    const payload: Record<string, unknown> = {}
    if (data.nombreUsuario !== undefined) payload.nombre_usuario = data.nombreUsuario
    if (data.rol !== undefined) payload.rol = data.rol
    if (data.estado !== undefined) payload.estado = data.estado
    if (data.idPersonal !== undefined) payload.id_personal = data.idPersonal

    const { data: row, error } = await supabase
      .from('usuario')
      .update(payload)
      .eq('id_usuario', idUsuario)
      .select()
      .single()
    if (error) throw error
    return mapUsuario(row)
  },

  async createUsuarioViaEdge(params: {
    email: string
    password: string
    nombreUsuario: string
    rol: Usuario['rol']
    idPersonal?: number
  }): Promise<Usuario> {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('Sesión requerida')

    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(params),
    })

    const json = await res.json()
    if (!res.ok) throw new Error(json.error ?? 'Error creando usuario')
    return mapUsuario(json.usuario)
  },

  async getPersonal(): Promise<Personal[]> {
    const { data, error } = await supabase.from('personal').select('*').order('id_personal')
    if (error) throw error
    return (data ?? []).map(mapPersonal)
  },

  async getPersonalEmpresa(): Promise<Personal[]> {
    const { data, error } = await supabase
      .from('personal')
      .select('*')
      .eq('tipo_personal', 'empresa')
      .order('id_personal')
    if (error) throw error
    return (data ?? []).map(mapPersonal)
  },

  async getPersonalComedor(): Promise<Personal[]> {
    const { data, error } = await supabase
      .from('personal')
      .select('*')
      .eq('tipo_personal', 'comedor')
      .order('id_personal')
    if (error) throw error
    return (data ?? []).map(mapPersonal)
  },

  async addPersonal(item: Omit<Personal, 'idPersonal'>): Promise<Personal> {
    const { data, error } = await supabase
      .from('personal')
      .insert(mapPersonalToDb(item))
      .select()
      .single()
    if (error) throw error
    return mapPersonal(data)
  },

  async updatePersonal(idPersonal: number, data: Partial<Personal>): Promise<Personal> {
    const { data: row, error } = await supabase
      .from('personal')
      .update(mapPersonalToDb(data))
      .eq('id_personal', idPersonal)
      .select()
      .single()
    if (error) throw error
    return mapPersonal(row)
  },

  async deletePersonal(idPersonal: number): Promise<void> {
    const { error } = await supabase.from('personal').delete().eq('id_personal', idPersonal)
    if (error) throw error
  },

  async getMateriaPrimaInventario(tipoItem?: 'material' | 'alimento'): Promise<MateriaPrimaInventario[]> {
    let query = supabase.from('v_inventario_materia_prima').select('*').order('nombre')
    if (tipoItem) query = query.eq('tipo_item', tipoItem)
    const { data, error } = await query
    if (error) throw error
    return (data ?? []).map(mapInventario)
  },

  async addMateriaPrima(
    item: Omit<import('@/domain/models/materia-prima').MateriaPrima, 'idMateriaPrima' | 'idMovimiento'>,
    idUsuario: number,
    stockInicial: number,
    stockMinimo?: number
  ): Promise<MateriaPrimaInventario> {
    const { data: materia, error: materiaError } = await supabase
      .from('materia_prima')
      .insert({
        ...mapMateriaToDb({ ...item, stockMinimo: stockMinimo ?? 0 }),
        stock_minimo: stockMinimo ?? 0,
      })
      .select()
      .single()
    if (materiaError) throw materiaError

    const { data: mov, error: movError } = await supabase
      .from('movimiento')
      .insert({
        id_usuario: idUsuario,
        id_materia_prima: materia.id_materia_prima,
        tipo_movimiento: 'entrada',
        cantidad: stockInicial,
        stock_anterior: 0,
        stock_nuevo: stockInicial,
        motivo: 'Alta de materia prima',
        fecha_movimiento: new Date().toISOString().split('T')[0],
      })
      .select()
      .single()
    if (movError) throw movError

    await supabase
      .from('materia_prima')
      .update({ id_movimiento: mov.id_movimiento })
      .eq('id_materia_prima', materia.id_materia_prima)

    const { data: inv } = await supabase
      .from('v_inventario_materia_prima')
      .select('*')
      .eq('id_materia_prima', materia.id_materia_prima)
      .single()

    return mapInventario(inv!)
  },

  async getMenus(): Promise<Menu[]> {
    const { data, error } = await supabase.from('menu').select('*').order('id_menu')
    if (error) throw error
    return (data ?? []).map(mapMenu)
  },

  async addMenu(menu: Omit<Menu, 'idMenu'>): Promise<Menu> {
    const { data, error } = await supabase
      .from('menu')
      .insert(mapMenuToDb(menu))
      .select()
      .single()
    if (error) throw error
    return mapMenu(data)
  },

  async updateMenu(
    idMenu: number,
    data: Partial<Menu>,
    idUsuario?: number
  ): Promise<MenuUpdateResult> {
    const { data: existing } = await supabase.from('menu').select('descripcion').eq('id_menu', idMenu).single()
    const descripcionChanged =
      data.descripcion !== undefined && data.descripcion !== existing?.descripcion

    const { data: row, error } = await supabase
      .from('menu')
      .update(mapMenuToDb(data))
      .eq('id_menu', idMenu)
      .select()
      .single()
    if (error) throw error

    let movementsCreated = 0
    let affectedIngredients: string[] = []

    if (idUsuario && descripcionChanged) {
      const { data: result, error: rpcError } = await supabase.rpc('registrar_consumo_menu', {
        p_id_menu: idMenu,
        p_id_usuario: idUsuario,
        p_porciones: 1,
      })
      if (rpcError) throw rpcError
      const parsed = result as { movements_created: number; affected_ingredients: string[] }
      movementsCreated = parsed.movements_created
      affectedIngredients = parsed.affected_ingredients ?? []
    }

    return { menu: mapMenu(row), movementsCreated, affectedIngredients }
  },

  async getDetalleMenu(): Promise<DetalleMenu[]> {
    const { data, error } = await supabase.from('detalle_menu').select('*').order('id_detalle_menu')
    if (error) throw error
    return (data ?? []).map(mapDetalleMenu)
  },

  async getDetalleMenuByMenuId(idMenu: number): Promise<DetalleMenu[]> {
    const { data, error } = await supabase.from('detalle_menu').select('*').eq('id_menu', idMenu)
    if (error) throw error
    return (data ?? []).map(mapDetalleMenu)
  },

  async upsertDetalleMenu(items: Omit<DetalleMenu, 'idDetalleMenu'>[], idMenu: number): Promise<DetalleMenu[]> {
    await supabase.from('detalle_menu').delete().eq('id_menu', idMenu)
    if (items.length === 0) return []

    const { data, error } = await supabase
      .from('detalle_menu')
      .insert(
        items.map((item) => ({
          id_menu: idMenu,
          id_materia_prima: item.idMateriaPrima,
          unidad_medida: item.unidadMedida,
          cantidad_porcion: item.cantidadPorcion,
        }))
      )
      .select()
    if (error) throw error
    return (data ?? []).map(mapDetalleMenu)
  },

  async getHorarios(): Promise<HorarioServicio[]> {
    const { data, error } = await supabase.from('horario_servicio').select('*').order('id_horario')
    if (error) throw error
    return (data ?? []).map(mapHorario)
  },

  async addHorario(horario: Omit<HorarioServicio, 'idHorario'>): Promise<HorarioServicio> {
    const { data, error } = await supabase
      .from('horario_servicio')
      .insert(mapHorarioToDb(horario))
      .select()
      .single()
    if (error) throw error
    return mapHorario(data)
  },

  async updateHorario(idHorario: number, data: Partial<HorarioServicio>): Promise<HorarioServicio> {
    const { data: row, error } = await supabase
      .from('horario_servicio')
      .update(mapHorarioToDb(data))
      .eq('id_horario', idHorario)
      .select()
      .single()
    if (error) throw error
    return mapHorario(row)
  },

  async getMovimientos(): Promise<Movimiento[]> {
    const { data, error } = await supabase
      .from('movimiento')
      .select('*')
      .order('fecha_movimiento', { ascending: false })
      .order('id_movimiento', { ascending: false })
    if (error) throw error
    return (data ?? []).map(mapMovimiento)
  },

  async addMovimiento(
    movement: Omit<Movimiento, 'idMovimiento'>,
    idMateriaPrima: number
  ): Promise<Movimiento> {
    const stockActual = await getStockActual(idMateriaPrima)
    const stock = applyStockDelta(stockActual, movement.cantidad, movement.tipoMovimiento)

    const { data, error } = await supabase
      .from('movimiento')
      .insert({
        id_usuario: movement.idUsuario,
        id_materia_prima: idMateriaPrima,
        tipo_movimiento: movement.tipoMovimiento,
        cantidad: stock.cantidad,
        stock_anterior: stock.stockAnterior,
        stock_nuevo: stock.stockNuevo,
        motivo: movement.motivo,
        fecha_movimiento: movement.fechaMovimiento,
      })
      .select()
      .single()
    if (error) throw error

    await supabase
      .from('materia_prima')
      .update({ id_movimiento: data.id_movimiento })
      .eq('id_materia_prima', idMateriaPrima)

    return mapMovimiento(data)
  },

  async getRegistrosComida(): Promise<RegistroComida[]> {
    const { data, error } = await supabase
      .from('registro_comida')
      .select('*')
      .order('fecha_registro', { ascending: false })
    if (error) throw error
    return (data ?? []).map(mapRegistroComida)
  },

  async addRegistroComida(registro: Omit<RegistroComida, 'idRegistro'>): Promise<RegistroComida> {
    const fecha = registro.fechaRegistro ?? new Date().toISOString().split('T')[0]

    const { data: existing } = await supabase
      .from('registro_comida')
      .select('*')
      .eq('id_menu', registro.idMenu)
      .eq('id_horario', registro.idHorario)
      .eq('departamento_personal', registro.departamentoPersonal)
      .eq('fecha_registro', fecha)
      .maybeSingle()

    if (existing) {
      const { data, error } = await supabase
        .from('registro_comida')
        .update({
          cantidad: registro.cantidad,
          id_personal: registro.idPersonal,
        })
        .eq('id_registro', existing.id_registro)
        .select()
        .single()
      if (error) throw error
      return mapRegistroComida(data)
    }

    const { data, error } = await supabase
      .from('registro_comida')
      .insert({
        id_menu: registro.idMenu,
        id_personal: registro.idPersonal,
        departamento_personal: registro.departamentoPersonal,
        cantidad: registro.cantidad,
        id_horario: registro.idHorario,
        fecha_registro: fecha,
      })
      .select()
      .single()
    if (error) throw error
    return mapRegistroComida(data)
  },

  async getReportes(): Promise<Reporte[]> {
    const { data, error } = await supabase.from('reporte').select('*').order('id_reporte', { ascending: false })
    if (error) throw error
    return (data ?? []).map(mapReporte)
  },

  async createReporte(reporte: Omit<Reporte, 'idReporte'>): Promise<Reporte> {
    const { data, error } = await supabase
      .from('reporte')
      .insert({
        id_usuario: reporte.idUsuario,
        tipo_reporte: reporte.tipoReporte,
        fecha_inicio: reporte.fechaInicio,
        fecha_fin: reporte.fechaFin,
        total_comidas: reporte.totalComidas,
        id_registro: reporte.idRegistro ?? null,
      })
      .select()
      .single()
    if (error) throw error
    return mapReporte(data)
  },
}

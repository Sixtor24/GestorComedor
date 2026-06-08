import { personal as personalSeed } from '@/data/personal'
import { usuarios as usuariosSeed } from '@/data/usuarios'
import { materiaPrima as materiaPrimaSeed, umbralesStock } from '@/data/materia-prima'
import { menus as menusSeed } from '@/data/menus'
import { detalleMenu as detalleMenuSeed } from '@/data/detalle-menu'
import { horarios as horariosSeed } from '@/data/horarios'
import { registrosComida as registrosSeed } from '@/data/registros-comida'
import { movimientos as movimientosSeed } from '@/data/movimientos'
import { reportes as reportesSeed } from '@/data/reportes'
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
  applyStockDelta,
  buildInventario,
  findPersonalNombre,
  getMenuConsumption,
} from '@/lib/er-helpers'

const delay = (ms: number = 500) => new Promise((resolve) => setTimeout(resolve, ms))

export interface MenuUpdateResult {
  menu: Menu
  movementsCreated: number
  affectedIngredients: string[]
}

let personalState = [...personalSeed]
let menusState = [...menusSeed]
let detalleMenuState = [...detalleMenuSeed]
let horariosState = [...horariosSeed]
let registrosState = [...registrosSeed]
let movimientosState = [...movimientosSeed]
let materiaPrimaState = [...materiaPrimaSeed]
let reportesState = [...reportesSeed]

let movimientoIdCounter = movimientosState.length
let registroIdCounter = registrosState.length
let personalIdCounter = personalState.length

function nextMovimientoId() {
  movimientoIdCounter += 1
  return movimientoIdCounter
}

function nextRegistroId() {
  registroIdCounter += 1
  return registroIdCounter
}

function nextPersonalId() {
  personalIdCounter += 1
  return personalIdCounter
}

function getInventario(): MateriaPrimaInventario[] {
  return buildInventario(materiaPrimaState, movimientosState, umbralesStock)
}

function registerMovement(
  movement: Omit<Movimiento, 'idMovimiento'>,
  idMateriaPrima: number
): Movimiento {
  const newMovement = { ...movement, idMovimiento: nextMovimientoId(), idMateriaPrima }
  movimientosState.unshift(newMovement)
  materiaPrimaState = materiaPrimaState.map((materia) =>
    materia.idMateriaPrima === idMateriaPrima
      ? { ...materia, idMovimiento: newMovement.idMovimiento }
      : materia
  )
  return newMovement
}

function processMenuInventoryOnSave(
  idMenu: number,
  idUsuario: number
): { movementsCreated: number; affectedIngredients: string[] } {
  const lines = getMenuConsumption(detalleMenuState, idMenu, 1)
  const affectedIngredients: string[] = []
  let movementsCreated = 0
  const today = new Date().toISOString().split('T')[0]
  const inventario = getInventario()

  for (const line of lines) {
    const materia = materiaPrimaState.find((item) => item.idMateriaPrima === line.idMateriaPrima)
    const stockActual = inventario.find((i) => i.idMateriaPrima === line.idMateriaPrima)?.stockActual ?? 0
    if (!materia) continue

    const stock = applyStockDelta(stockActual, line.cantidad, 'salida')
    registerMovement(
      {
        idUsuario,
        tipoMovimiento: 'salida',
        cantidad: stock.cantidad,
        stockAnterior: stock.stockAnterior,
        stockNuevo: stock.stockNuevo,
        fechaMovimiento: today,
        motivo: 'Consumo por menú planificado (S2)',
      },
      line.idMateriaPrima
    )
    affectedIngredients.push(materia.nombre)
    movementsCreated += 1
  }

  return { movementsCreated, affectedIngredients }
}

function toUsuarioSesion(usuario: Usuario): UsuarioSesion {
  return {
    idUsuario: usuario.idUsuario,
    nombreUsuario: usuario.nombreUsuario,
    rol: usuario.rol,
    nombresApellidos: findPersonalNombre(personalState, usuario.idPersonal ?? 0),
    idPersonal: usuario.idPersonal,
  }
}

export const mockApi = {
  async login(nombreUsuario: string, contrasena: string): Promise<UsuarioSesion | null> {
    await delay(800)
    const usuario = usuariosSeed.find(
      (u) =>
        u.nombreUsuario === nombreUsuario &&
        u.contrasena === contrasena &&
        u.estado === 'activo'
    )
    return usuario ? toUsuarioSesion(usuario) : null
  },

  async getUsuarios(): Promise<Usuario[]> {
    await delay(400)
    return usuariosSeed.map(({ contrasena: _c, ...usuario }) => usuario)
  },

  async updateUsuario(idUsuario: number, data: Partial<Usuario>): Promise<Usuario> {
    await delay(400)
    const idx = usuariosSeed.findIndex((u) => u.idUsuario === idUsuario)
    if (idx < 0) throw new Error('Usuario no encontrado')
    if (usuariosSeed[idx].rol === 'admin' && data.estado === 'inactivo') {
      throw new Error('No puedes desactivar al administrador del sistema')
    }
    const { rol: _rol, ...safeData } = data
    Object.assign(usuariosSeed[idx], safeData)
    const { contrasena: _c, ...usuario } = usuariosSeed[idx]
    return usuario
  },

  async createUsuarioViaEdge(): Promise<Usuario> {
    throw new Error('Crear usuarios requiere Supabase Edge Function')
  },

  async addMenu(menu: Omit<Menu, 'idMenu'>): Promise<Menu> {
    await delay(400)
    const idMenu = Math.max(0, ...menusState.map((m) => m.idMenu)) + 1
    const nuevo = { ...menu, idMenu }
    menusState.push(nuevo)
    return nuevo
  },

  async upsertDetalleMenu(items: Omit<DetalleMenu, 'idDetalleMenu'>[], idMenu: number): Promise<DetalleMenu[]> {
    await delay(400)
    detalleMenuState = detalleMenuState.filter((d) => d.idMenu !== idMenu)
    const nuevos = items.map((item, i) => ({
      ...item,
      idMenu,
      idDetalleMenu: detalleMenuState.length + i + 1,
    }))
    detalleMenuState.push(...nuevos)
    return nuevos
  },

  async updateHorario(idHorario: number, data: Partial<HorarioServicio>): Promise<HorarioServicio> {
    await delay(400)
    horariosState = horariosState.map((h) =>
      h.idHorario === idHorario ? { ...h, ...data } : h
    )
    return horariosState.find((h) => h.idHorario === idHorario)!
  },

  async createReporte(reporte: Omit<Reporte, 'idReporte'>): Promise<Reporte> {
    await delay(400)
    const idReporte = Math.max(0, ...reportesState.map((r) => r.idReporte)) + 1
    const nuevo = { ...reporte, idReporte }
    reportesState.unshift(nuevo)
    return nuevo
  },

  async getPersonal(): Promise<Personal[]> {
    await delay(400)
    return [...personalState]
  },

  async getPersonalEmpresa(): Promise<Personal[]> {
    await delay(400)
    return personalState.filter((p) => p.tipoPersonal === 'empresa')
  },

  async getPersonalComedor(): Promise<Personal[]> {
    await delay(400)
    return personalState.filter((p) => p.tipoPersonal === 'comedor')
  },

  async addPersonal(item: Omit<Personal, 'idPersonal'>): Promise<Personal> {
    await delay(400)
    const nuevo = { ...item, idPersonal: nextPersonalId() }
    personalState.push(nuevo)
    return nuevo
  },

  async updatePersonal(idPersonal: number, data: Partial<Personal>): Promise<Personal> {
    await delay(400)
    personalState = personalState.map((p) =>
      p.idPersonal === idPersonal ? { ...p, ...data } : p
    )
    return personalState.find((p) => p.idPersonal === idPersonal)!
  },

  async deletePersonal(idPersonal: number): Promise<void> {
    await delay(400)
    personalState = personalState.filter((p) => p.idPersonal !== idPersonal)
  },

  async getMateriaPrimaInventario(tipoItem?: 'material' | 'alimento'): Promise<MateriaPrimaInventario[]> {
    await delay(400)
    const inv = getInventario()
    if (!tipoItem) return inv
    return inv.filter((item) => (item.tipoItem ?? 'alimento') === tipoItem)
  },

  async addMateriaPrima(
    item: Omit<import('@/domain/models/materia-prima').MateriaPrima, 'idMateriaPrima' | 'idMovimiento'>,
    idUsuario: number,
    stockInicial: number,
    stockMinimo?: number
  ): Promise<MateriaPrimaInventario> {
    await delay(400)
    const idMateriaPrima = Math.max(0, ...materiaPrimaState.map((m) => m.idMateriaPrima)) + 1
    const movimiento = registerMovement(
      {
        idUsuario,
        tipoMovimiento: 'entrada',
        cantidad: stockInicial,
        stockAnterior: 0,
        stockNuevo: stockInicial,
        motivo: 'Alta de materia prima',
        fechaMovimiento: new Date().toISOString().split('T')[0],
      },
      idMateriaPrima
    )
    const nueva = { ...item, idMateriaPrima, idMovimiento: movimiento.idMovimiento }
    materiaPrimaState.push(nueva)
    if (stockMinimo !== undefined) {
      umbralesStock[idMateriaPrima] = stockMinimo
    }
    return buildInventario(materiaPrimaState, movimientosState, umbralesStock).find(
      (m) => m.idMateriaPrima === idMateriaPrima
    )!
  },

  async getMenus(): Promise<Menu[]> {
    await delay(400)
    return [...menusState]
  },

  async updateMenu(
    idMenu: number,
    data: Partial<Menu>,
    idUsuario?: number
  ): Promise<MenuUpdateResult> {
    await delay(400)
    const existing = menusState.find((m) => m.idMenu === idMenu)
    const descripcionChanged =
      data.descripcion !== undefined && data.descripcion !== existing?.descripcion

    menusState = menusState.map((m) => (m.idMenu === idMenu ? { ...m, ...data } : m))
    const menu = menusState.find((m) => m.idMenu === idMenu)!

    const inventory =
      idUsuario && descripcionChanged
        ? processMenuInventoryOnSave(idMenu, idUsuario)
        : { movementsCreated: 0, affectedIngredients: [] as string[] }

    return { menu, ...inventory }
  },

  async getDetalleMenu(): Promise<DetalleMenu[]> {
    await delay(400)
    return [...detalleMenuState]
  },

  async getDetalleMenuByMenuId(idMenu: number): Promise<DetalleMenu[]> {
    await delay(400)
    return detalleMenuState.filter((detail) => detail.idMenu === idMenu)
  },

  async getHorarios(): Promise<HorarioServicio[]> {
    await delay(400)
    return [...horariosState]
  },

  async addHorario(horario: Omit<HorarioServicio, 'idHorario'>): Promise<HorarioServicio> {
    await delay(400)
    const idHorario = Math.max(0, ...horariosState.map((h) => h.idHorario)) + 1
    const nuevo = { ...horario, idHorario }
    horariosState.push(nuevo)
    return nuevo
  },

  async getMovimientos(): Promise<Movimiento[]> {
    await delay(400)
    return [...movimientosState]
  },

  async addMovimiento(
    movement: Omit<Movimiento, 'idMovimiento'>,
    idMateriaPrima: number
  ): Promise<Movimiento> {
    await delay(400)
    return registerMovement(movement, idMateriaPrima)
  },

  async getRegistrosComida(): Promise<RegistroComida[]> {
    await delay(400)
    return [...registrosState]
  },

  async addRegistroComida(registro: Omit<RegistroComida, 'idRegistro'>): Promise<RegistroComida> {
    await delay(400)
    const fecha = registro.fechaRegistro ?? new Date().toISOString().split('T')[0]
    const existingIndex = registrosState.findIndex(
      (item) =>
        item.idMenu === registro.idMenu &&
        item.idHorario === registro.idHorario &&
        item.departamentoPersonal === registro.departamentoPersonal &&
        (item.fechaRegistro ?? '') === fecha
    )

    if (existingIndex >= 0) {
      const saved = { ...registrosState[existingIndex], ...registro }
      registrosState[existingIndex] = saved
      return saved
    }

    const saved = { ...registro, idRegistro: nextRegistroId(), fechaRegistro: fecha }
    registrosState.push(saved)
    return saved
  },

  async getReportes(): Promise<Reporte[]> {
    await delay(400)
    return [...reportesState]
  },
}

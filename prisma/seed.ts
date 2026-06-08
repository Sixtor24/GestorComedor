import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { createClient } from '@supabase/supabase-js'

const prisma = new PrismaClient()

const supabaseUrl = process.env.VITE_SUPABASE_URL ?? process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

async function ensureAuthUser(email: string, password: string) {
  if (!supabaseUrl || !serviceRoleKey) {
    console.warn(`⚠ Sin SUPABASE_SERVICE_ROLE_KEY — omitiendo usuario Auth: ${email}`)
    return null
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { data: existing } = await admin.auth.admin.listUsers()
  const found = existing?.users?.find((u) => u.email === email)
  if (found) return found.id

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error) throw new Error(`Error creando ${email}: ${error.message}`)
  return data.user.id
}

async function main() {
  console.log('🌱 Iniciando seed GestorComedor...')

  const adminAuthId = await ensureAuthUser('admin@comedor.local', 'Admin123!')
  const supervisorAuthId = await ensureAuthUser('supervisor@comedor.local', 'Supervisor123!')

  await prisma.reporte.deleteMany()
  await prisma.registroComida.deleteMany()
  await prisma.movimiento.deleteMany()
  await prisma.detalleMenu.deleteMany()
  await prisma.menu.deleteMany()
  await prisma.horarioServicio.deleteMany()
  await prisma.materiaPrima.deleteMany()
  await prisma.usuario.deleteMany()
  await prisma.personal.deleteMany()

  const personalData = [
    { nombresApellidos: 'Carlos Administrador', tipoDocumento: 'V' as const, numeroDocumento: 11111111, tipoPersonal: 'empresa' as const, cargo: 'Administración', estado: 'activo' as const, fechaIngreso: new Date('2022-03-15') },
    { nombresApellidos: 'Ana López', tipoDocumento: 'V' as const, numeroDocumento: 12345678, tipoPersonal: 'empresa' as const, cargo: 'Administración', estado: 'activo' as const, fechaIngreso: new Date('2022-03-15') },
    { nombresApellidos: 'Ricardo Mesa', tipoDocumento: 'V' as const, numeroDocumento: 23456789, tipoPersonal: 'empresa' as const, cargo: 'Sistemas', estado: 'activo' as const, fechaIngreso: new Date('2021-06-01') },
    { nombresApellidos: 'Laura Martínez', tipoDocumento: 'V' as const, numeroDocumento: 34567890, tipoPersonal: 'empresa' as const, cargo: 'Recursos Humanos', estado: 'activo' as const, fechaIngreso: new Date('2023-01-10') },
    { nombresApellidos: 'Pedro Gómez', tipoDocumento: 'V' as const, numeroDocumento: 45678901, tipoPersonal: 'empresa' as const, cargo: 'Contabilidad', estado: 'inactivo' as const, fechaIngreso: new Date('2020-11-20') },
    { nombresApellidos: 'María Supervisora', tipoDocumento: 'V' as const, numeroDocumento: 56789012, tipoPersonal: 'comedor' as const, cargo: 'Supervisora de turno', estado: 'activo' as const, fechaIngreso: new Date('2021-08-01') },
    { nombresApellidos: 'José Ramírez', tipoDocumento: 'V' as const, numeroDocumento: 67890123, tipoPersonal: 'comedor' as const, cargo: 'Cocinero', estado: 'activo' as const, fechaIngreso: new Date('2020-05-10') },
    { nombresApellidos: 'Carmen Díaz', tipoDocumento: 'V' as const, numeroDocumento: 78901234, tipoPersonal: 'comedor' as const, cargo: 'Ayudante de cocina', estado: 'activo' as const, fechaIngreso: new Date('2022-11-03') },
  ]

  const personal = []
  for (const p of personalData) {
    personal.push(await prisma.personal.create({ data: p }))
  }

  const adminPersonal = personal.find((p) => p.nombresApellidos === 'Carlos Administrador')!
  const supervisorPersonal = personal.find((p) => p.nombresApellidos === 'María Supervisora')!

  const adminUser = await prisma.usuario.create({
    data: {
      nombreUsuario: 'admin',
      email: 'admin@comedor.local',
      authUserId: adminAuthId,
      rol: 'admin',
      estado: 'activo',
      idPersonal: adminPersonal.idPersonal,
      fechaCreacion: new Date('2024-01-15'),
    },
  })

  const supervisorUser = await prisma.usuario.create({
    data: {
      nombreUsuario: 'supervisor',
      email: 'supervisor@comedor.local',
      authUserId: supervisorAuthId,
      rol: 'supervisor',
      estado: 'activo',
      idPersonal: supervisorPersonal.idPersonal,
      fechaCreacion: new Date('2024-02-01'),
    },
  })

  const materias = [
    { nombre: 'Arroz Premium', codigo: 1001, descripcion: 'Arroz blanco grano largo', categoria: 'Granos', tipoItem: 'alimento' as const, fechaVencimiento: new Date('2026-12-31'), stockMinimo: 50 },
    { nombre: 'Aceite Vegetal', codigo: 1002, descripcion: 'Aceite mezcla para cocción', categoria: 'Condimentos', tipoItem: 'alimento' as const, fechaVencimiento: new Date('2026-08-15'), stockMinimo: 20 },
    { nombre: 'Pollo', codigo: 1003, descripcion: 'Pollo entero refrigerado', categoria: 'Proteínas', tipoItem: 'alimento' as const, fechaVencimiento: new Date('2026-06-15'), requiereRefrigeracion: true, stockMinimo: 15 },
    { nombre: 'Carne de Res', codigo: 1004, descripcion: 'Corte magro para guisos', categoria: 'Proteínas', tipoItem: 'alimento' as const, fechaVencimiento: new Date('2026-06-20'), requiereRefrigeracion: true, stockMinimo: 20 },
    { nombre: 'Leche Entera', codigo: 1005, descripcion: 'Leche pasteurizada entera', categoria: 'Lácteos', tipoItem: 'alimento' as const, fechaVencimiento: new Date('2026-06-12'), requiereRefrigeracion: true, stockMinimo: 15 },
    { nombre: 'Harina de Trigo', codigo: 1006, descripcion: 'Harina todo uso', categoria: 'Granos', tipoItem: 'alimento' as const, fechaVencimiento: new Date('2026-10-01'), stockMinimo: 25 },
    { nombre: 'Pasta', codigo: 1007, descripcion: 'Pasta corta tipo macarrones', categoria: 'Granos', tipoItem: 'alimento' as const, fechaVencimiento: new Date('2027-01-30'), stockMinimo: 15 },
    { nombre: 'Ollas industriales', codigo: 2001, descripcion: 'Olla acero 50L', categoria: 'Utensilios', tipoItem: 'material' as const, fechaVencimiento: new Date('2030-01-01'), stockMinimo: 2 },
    { nombre: 'Cuchillos chef', codigo: 2002, descripcion: 'Set cuchillos cocina', categoria: 'Utensilios', tipoItem: 'material' as const, fechaVencimiento: new Date('2030-01-01'), stockMinimo: 5 },
    { nombre: 'Delantales', codigo: 2003, descripcion: 'Delantal impermeable', categoria: 'EPP', tipoItem: 'material' as const, fechaVencimiento: new Date('2030-01-01'), stockMinimo: 10 },
  ]

  const materiasCreadas = []
  for (const m of materias) {
    materiasCreadas.push(await prisma.materiaPrima.create({ data: m }))
  }
  const materiaByCodigo = new Map(materiasCreadas.map((m) => [m.codigo, m]))

  const horarios = [
    { nombreHorario: 'Desayuno', tipoComida: 'desayuno' as const, diasSemana: 'Lun-Vie', horaInicio: '06:30', horaFin: '09:00' },
    { nombreHorario: 'Almuerzo', tipoComida: 'almuerzo' as const, diasSemana: 'Lun-Vie', horaInicio: '11:30', horaFin: '14:00' },
    { nombreHorario: 'Merienda', tipoComida: 'merienda' as const, diasSemana: 'Lun-Vie', horaInicio: '15:30', horaFin: '17:00' },
    { nombreHorario: 'Cena', tipoComida: 'cena' as const, diasSemana: 'Lun-Sáb', horaInicio: '18:00', horaFin: '20:00' },
  ]

  const horariosCreados = []
  for (const h of horarios) {
    horariosCreados.push(await prisma.horarioServicio.create({ data: h }))
  }
  const horarioByTipo = new Map(horariosCreados.map((h) => [h.tipoComida, h]))

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const menus = [
    { idUsuario: supervisorUser.idUsuario, nombre: 'Desayuno corporativo', descripcion: 'Arepa con queso\nJugo de naranja natural\nFruta de estación', tipoComida: 'desayuno' as const, fechaCreacion: today },
    { idUsuario: supervisorUser.idUsuario, nombre: 'Almuerzo ejecutivo', descripcion: 'Pollo al horno con hierbas\nArroz primavera\nEnsalada mixta\nJugo de frutas', tipoComida: 'almuerzo' as const, fechaCreacion: today },
    { idUsuario: supervisorUser.idUsuario, nombre: 'Merienda saludable', descripcion: 'Yogurt parfait\nGalletas integrales\nTé o café', tipoComida: 'merienda' as const, fechaCreacion: today },
    { idUsuario: supervisorUser.idUsuario, nombre: 'Cena ligera', descripcion: 'Sopa de vegetales\nEnsalada César\nPan artesanal', tipoComida: 'cena' as const, fechaCreacion: today },
  ]

  const menusCreados = []
  for (const menu of menus) {
    menusCreados.push(await prisma.menu.create({ data: menu }))
  }
  const menuByTipo = new Map(menusCreados.map((m) => [m.tipoComida, m]))

  const detalles = [
    { menu: 'desayuno' as const, codigo: 1001, unidadMedida: 'kg', cantidadPorcion: 0.05 },
    { menu: 'desayuno' as const, codigo: 1005, unidadMedida: 'L', cantidadPorcion: 0.1 },
    { menu: 'almuerzo' as const, codigo: 1003, unidadMedida: 'kg', cantidadPorcion: 0.25 },
    { menu: 'almuerzo' as const, codigo: 1001, unidadMedida: 'kg', cantidadPorcion: 0.15 },
    { menu: 'almuerzo' as const, codigo: 1002, unidadMedida: 'L', cantidadPorcion: 0.02 },
    { menu: 'merienda' as const, codigo: 1005, unidadMedida: 'L', cantidadPorcion: 0.05 },
    { menu: 'merienda' as const, codigo: 1006, unidadMedida: 'kg', cantidadPorcion: 0.02 },
    { menu: 'cena' as const, codigo: 1004, unidadMedida: 'kg', cantidadPorcion: 0.1 },
    { menu: 'cena' as const, codigo: 1007, unidadMedida: 'kg', cantidadPorcion: 0.08 },
  ]

  for (const d of detalles) {
    await prisma.detalleMenu.create({
      data: {
        idMenu: menuByTipo.get(d.menu)!.idMenu,
        idMateriaPrima: materiaByCodigo.get(d.codigo)!.idMateriaPrima,
        unidadMedida: d.unidadMedida,
        cantidadPorcion: d.cantidadPorcion,
      },
    })
  }

  const movimientosIniciales = [
    { codigo: 1001, cantidad: 150, stockNuevo: 150 },
    { codigo: 1002, cantidad: 8, stockNuevo: 8 },
    { codigo: 1003, cantidad: 5, stockNuevo: 5 },
    { codigo: 1004, cantidad: 12.5, stockNuevo: 12.5 },
    { codigo: 1005, cantidad: 5, stockNuevo: 5 },
    { codigo: 1006, cantidad: 80, stockNuevo: 80 },
    { codigo: 1007, cantidad: 40, stockNuevo: 40 },
    { codigo: 2001, cantidad: 5, stockNuevo: 5 },
    { codigo: 2002, cantidad: 12, stockNuevo: 12 },
    { codigo: 2003, cantidad: 20, stockNuevo: 20 },
  ]

  for (const mov of movimientosIniciales) {
    const materia = materiaByCodigo.get(mov.codigo)!
    const created = await prisma.movimiento.create({
      data: {
        idUsuario: adminUser.idUsuario,
        idMateriaPrima: materia.idMateriaPrima,
        tipoMovimiento: 'entrada',
        cantidad: mov.cantidad,
        stockAnterior: 0,
        stockNuevo: mov.stockNuevo,
        motivo: 'Inventario inicial',
        fechaMovimiento: new Date('2024-01-10'),
      },
    })
    await prisma.materiaPrima.update({
      where: { idMateriaPrima: materia.idMateriaPrima },
      data: { idMovimiento: created.idMovimiento },
    })
  }

  await prisma.registroComida.createMany({
    data: [
      {
        idMenu: menuByTipo.get('almuerzo')!.idMenu,
        idPersonal: supervisorPersonal.idPersonal,
        departamentoPersonal: 'Operaciones',
        cantidad: 85,
        idHorario: horarioByTipo.get('almuerzo')!.idHorario,
        fechaRegistro: today,
      },
      {
        idMenu: menuByTipo.get('desayuno')!.idMenu,
        idPersonal: supervisorPersonal.idPersonal,
        departamentoPersonal: 'Administración',
        cantidad: 42,
        idHorario: horarioByTipo.get('desayuno')!.idHorario,
        fechaRegistro: today,
      },
    ],
  })

  console.log('✅ Seed completado')
  console.log('   admin@comedor.local / Admin123!')
  console.log('   supervisor@comedor.local / Supervisor123!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

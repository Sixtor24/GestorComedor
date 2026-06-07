import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mockApi } from '@/infrastructure/repositories/mock-api'
import { Personal } from '@/domain/models/personal'
import { Usuario } from '@/domain/models/usuario'
import { Menu } from '@/domain/models/menu'
import { HorarioServicio } from '@/domain/models/horario-servicio'
import { RegistroComida } from '@/domain/models/registro-comida'
import { Movimiento } from '@/domain/models/movimiento'
import { MateriaPrima } from '@/domain/models/materia-prima'

export type PublicUsuario = Omit<Usuario, 'contrasena'>

export function usePersonal() {
  return useQuery({
    queryKey: ['personal'],
    queryFn: mockApi.getPersonal,
  })
}

export function usePersonalEmpresa() {
  return useQuery({
    queryKey: ['personal', 'empresa'],
    queryFn: mockApi.getPersonalEmpresa,
  })
}

export function usePersonalComedor() {
  return useQuery({
    queryKey: ['personal', 'comedor'],
    queryFn: mockApi.getPersonalComedor,
  })
}

export function useAddPersonal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Personal, 'idPersonal'>) => mockApi.addPersonal(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['personal'] })
    },
  })
}

export function useUpdatePersonal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ idPersonal, data }: { idPersonal: number; data: Partial<Personal> }) =>
      mockApi.updatePersonal(idPersonal, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['personal'] }),
  })
}

export function useDeletePersonal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (idPersonal: number) => mockApi.deletePersonal(idPersonal),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['personal'] }),
  })
}

export function useMateriaPrimaInventario() {
  return useQuery({
    queryKey: ['materiaPrimaInventario'],
    queryFn: mockApi.getMateriaPrimaInventario,
  })
}

export function useAddMateriaPrima() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      data,
      idUsuario,
      stockInicial,
      stockMinimo,
    }: {
      data: Omit<MateriaPrima, 'idMateriaPrima' | 'idMovimiento'>
      idUsuario: number
      stockInicial: number
      stockMinimo?: number
    }) => mockApi.addMateriaPrima(data, idUsuario, stockInicial, stockMinimo),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materiaPrimaInventario'] })
      qc.invalidateQueries({ queryKey: ['movimientos'] })
    },
  })
}

export function useMenus() {
  return useQuery({
    queryKey: ['menus'],
    queryFn: mockApi.getMenus,
  })
}

export function useUpdateMenu() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      idMenu,
      data,
      idUsuario,
    }: {
      idMenu: number
      data: Partial<Menu>
      idUsuario?: number
    }) => mockApi.updateMenu(idMenu, data, idUsuario),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menus'] })
      qc.invalidateQueries({ queryKey: ['materiaPrimaInventario'] })
      qc.invalidateQueries({ queryKey: ['movimientos'] })
    },
  })
}

export function useHorarios() {
  return useQuery({
    queryKey: ['horarios'],
    queryFn: mockApi.getHorarios,
  })
}

export function useAddHorario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<HorarioServicio, 'idHorario'>) => mockApi.addHorario(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['horarios'] }),
  })
}

export function useRegistrosComida() {
  return useQuery({
    queryKey: ['registrosComida'],
    queryFn: mockApi.getRegistrosComida,
  })
}

export function useAddRegistroComida() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<RegistroComida, 'idRegistro'>) => mockApi.addRegistroComida(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['registrosComida'] }),
  })
}

export function useAddMovimiento() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      movement,
      idMateriaPrima,
    }: {
      movement: Omit<Movimiento, 'idMovimiento'>
      idMateriaPrima: number
    }) => mockApi.addMovimiento(movement, idMateriaPrima),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['movimientos'] })
      qc.invalidateQueries({ queryKey: ['materiaPrimaInventario'] })
    },
  })
}

export function useDetalleMenu() {
  return useQuery({
    queryKey: ['detalleMenu'],
    queryFn: mockApi.getDetalleMenu,
  })
}

export function useMovimientos() {
  return useQuery({
    queryKey: ['movimientos'],
    queryFn: mockApi.getMovimientos,
  })
}

export function useUsuarios() {
  return useQuery({
    queryKey: ['usuarios'],
    queryFn: mockApi.getUsuarios,
  })
}

export function useReportes() {
  return useQuery({
    queryKey: ['reportes'],
    queryFn: mockApi.getReportes,
  })
}

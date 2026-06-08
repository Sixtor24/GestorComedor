import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/infrastructure/repositories'
import { Personal } from '@/domain/models/personal'
import { Usuario } from '@/domain/models/usuario'
import { Menu } from '@/domain/models/menu'
import { HorarioServicio } from '@/domain/models/horario-servicio'
import { RegistroComida } from '@/domain/models/registro-comida'
import { Movimiento } from '@/domain/models/movimiento'
import { MateriaPrima, TipoItem } from '@/domain/models/materia-prima'
import { DetalleMenu } from '@/domain/models/detalle-menu'
import { Reporte } from '@/domain/models/reporte'

export function usePersonal() {
  return useQuery({
    queryKey: ['personal'],
    queryFn: api.getPersonal,
  })
}

export function usePersonalEmpresa() {
  return useQuery({
    queryKey: ['personal', 'empresa'],
    queryFn: api.getPersonalEmpresa,
  })
}

export function usePersonalComedor() {
  return useQuery({
    queryKey: ['personal', 'comedor'],
    queryFn: api.getPersonalComedor,
  })
}

export function useAddPersonal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Personal, 'idPersonal'>) => api.addPersonal(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['personal'] })
    },
  })
}

export function useUpdatePersonal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ idPersonal, data }: { idPersonal: number; data: Partial<Personal> }) =>
      api.updatePersonal(idPersonal, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['personal'] }),
  })
}

export function useDeletePersonal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (idPersonal: number) => api.deletePersonal(idPersonal),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['personal'] }),
  })
}

export function useMateriaPrimaInventario(tipoItem?: TipoItem) {
  return useQuery({
    queryKey: ['materiaPrimaInventario', tipoItem ?? 'all'],
    queryFn: () => api.getMateriaPrimaInventario(tipoItem),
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
    }) => api.addMateriaPrima(data, idUsuario, stockInicial, stockMinimo),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materiaPrimaInventario'] })
      qc.invalidateQueries({ queryKey: ['movimientos'] })
    },
  })
}

export function useMenus() {
  return useQuery({
    queryKey: ['menus'],
    queryFn: api.getMenus,
  })
}

export function useAddMenu() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Menu, 'idMenu'>) => api.addMenu(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menus'] }),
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
    }) => api.updateMenu(idMenu, data, idUsuario),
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
    queryFn: api.getHorarios,
  })
}

export function useAddHorario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<HorarioServicio, 'idHorario'>) => api.addHorario(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['horarios'] }),
  })
}

export function useUpdateHorario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ idHorario, data }: { idHorario: number; data: Partial<HorarioServicio> }) =>
      api.updateHorario(idHorario, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['horarios'] }),
  })
}

export function useRegistrosComida() {
  return useQuery({
    queryKey: ['registrosComida'],
    queryFn: api.getRegistrosComida,
  })
}

export function useAddRegistroComida() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<RegistroComida, 'idRegistro'>) => api.addRegistroComida(data),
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
    }) => api.addMovimiento(movement, idMateriaPrima),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['movimientos'] })
      qc.invalidateQueries({ queryKey: ['materiaPrimaInventario'] })
    },
  })
}

export function useDetalleMenu() {
  return useQuery({
    queryKey: ['detalleMenu'],
    queryFn: api.getDetalleMenu,
  })
}

export function useDetalleMenuByMenu(idMenu: number) {
  return useQuery({
    queryKey: ['detalleMenu', idMenu],
    queryFn: () => api.getDetalleMenuByMenuId(idMenu),
    enabled: idMenu > 0,
  })
}

export function useUpsertDetalleMenu() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ items, idMenu }: { items: Omit<DetalleMenu, 'idDetalleMenu'>[]; idMenu: number }) =>
      api.upsertDetalleMenu(items, idMenu),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['detalleMenu'] }),
  })
}

export function useMovimientos() {
  return useQuery({
    queryKey: ['movimientos'],
    queryFn: api.getMovimientos,
  })
}

export function useUsuarios() {
  return useQuery({
    queryKey: ['usuarios'],
    queryFn: api.getUsuarios,
  })
}

export function useUpdateUsuario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ idUsuario, data }: { idUsuario: number; data: Partial<Usuario> }) =>
      api.updateUsuario(idUsuario, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['usuarios'] }),
  })
}

export function useCreateUsuario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (params: {
      email: string
      password: string
      nombreUsuario: string
      rol: Usuario['rol']
      idPersonal?: number
    }) => api.createUsuarioViaEdge(params),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['usuarios'] }),
  })
}

export function useReportes() {
  return useQuery({
    queryKey: ['reportes'],
    queryFn: api.getReportes,
  })
}

export function useCreateReporte() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Reporte, 'idReporte'>) => api.createReporte(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reportes'] }),
  })
}

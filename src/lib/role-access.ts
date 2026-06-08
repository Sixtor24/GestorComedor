import { redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { Rol } from '@/domain/models/usuario'
import {
  LayoutDashboard,
  Package,
  UtensilsCrossed,
  Users,
  BarChart3,
  Clock,
  ClipboardList,
  UserCog,
} from 'lucide-react'

/**
 * Flujos según diagrama de secuencia corregido:
 * - A1: personal (solo admin)
 * - C1-C3: compartidos (admin + supervisor)
 * - S2-S3: gestión de menús y registro (admin + supervisor; supervisor no accede a A1/usuarios/panel)
 * - R1-R4: reportes (compartidos)
 */
export type UseCase =
  | 'schedules' // C3
  | 'inventory' // C2 alimentos
  | 'inventoryMaterials' // C2 materiales
  | 'menusConsult' // C1
  | 'menusManage' // S2
  | 'dailyRecord' // S3
  | 'reports' // R1-R4
  | 'users'
  | 'personal' // A1
  | 'panel' // resumen admin

export const USE_CASE_ACCESS: Record<UseCase, Rol[]> = {
  schedules: ['admin', 'supervisor'],
  inventory: ['admin', 'supervisor'],
  inventoryMaterials: ['admin', 'supervisor'],
  menusConsult: ['admin', 'supervisor'],
  menusManage: ['admin', 'supervisor'],
  dailyRecord: ['admin', 'supervisor'],
  reports: ['admin', 'supervisor'],
  users: ['admin'],
  personal: ['admin'],
  panel: ['admin'],
}

export const USE_CASE_LABELS: Record<UseCase, string> = {
  schedules: 'Configuración de horarios de servicio',
  inventory: 'Inventario de materia prima (alimentos)',
  inventoryMaterials: 'Inventario de materiales y utensilios',
  menusConsult: 'Consulta de menús del día',
  menusManage: 'Gestión de menús (crear/editar)',
  dailyRecord: 'Registro de comidas elaboradas / servidas',
  reports: 'Visualización de reportes',
  users: 'Gestión de usuarios',
  personal: 'Control del personal',
  panel: 'Panel administrativo',
}

export function requireUseCase(useCase: UseCase): void {
  const user = useAuthStore.getState().user
  if (!user || !USE_CASE_ACCESS[useCase].includes(user.rol)) {
    throw redirect({ to: '/dashboard' })
  }
}

export function canAccess(useCase: UseCase, role: Rol): boolean {
  return USE_CASE_ACCESS[useCase].includes(role)
}

export function getUseCaseDescription(useCase: UseCase, role: Rol): string {
  if (useCase === 'menusConsult' && canAccess('menusManage', role)) {
    return USE_CASE_LABELS.menusManage
  }
  return USE_CASE_LABELS[useCase]
}

type NavRoute =
  | '/dashboard'
  | '/admin/schedules'
  | '/admin/inventory-food'
  | '/admin/inventory-materials'
  | '/admin/menus'
  | '/supervisor/daily-record'
  | '/supervisor/reports'
  | '/admin/users'
  | '/admin/personal'
  | '/admin/panel'

export type NavItem = {
  icon: typeof LayoutDashboard
  label: string
  to: NavRoute
  useCase?: UseCase
}

/** Etiquetas cortas para sidebar (evitan desbordamiento) */
const NAV_LABELS: Record<UseCase, { admin: string; supervisor: string }> = {
  schedules: { admin: 'Horarios', supervisor: 'Horarios' },
  inventory: { admin: 'Alimentos', supervisor: 'Alimentos' },
  inventoryMaterials: { admin: 'Materiales', supervisor: 'Materiales' },
  menusConsult: { admin: 'Menús', supervisor: 'Menús' },
  menusManage: { admin: 'Menús', supervisor: 'Menús' },
  dailyRecord: { admin: 'Registro', supervisor: 'Registro' },
  reports: { admin: 'Reportes', supervisor: 'Reportes' },
  users: { admin: 'Usuarios', supervisor: 'Usuarios' },
  personal: { admin: 'Personal', supervisor: 'Personal' },
  panel: { admin: 'Panel', supervisor: 'Panel' },
}

const NAV_ICONS: Record<UseCase, typeof LayoutDashboard> = {
  schedules: Clock,
  inventory: Package,
  inventoryMaterials: Package,
  menusConsult: UtensilsCrossed,
  menusManage: UtensilsCrossed,
  dailyRecord: ClipboardList,
  reports: BarChart3,
  users: UserCog,
  personal: Users,
  panel: LayoutDashboard,
}

const NAV_ROUTES: Partial<Record<UseCase, NavRoute>> = {
  schedules: '/admin/schedules',
  inventory: '/admin/inventory-food',
  inventoryMaterials: '/admin/inventory-materials',
  menusConsult: '/admin/menus',
  dailyRecord: '/supervisor/daily-record',
  reports: '/supervisor/reports',
  users: '/admin/users',
  personal: '/admin/personal',
  panel: '/admin/panel',
}

const ADMIN_ORDER: UseCase[] = ['schedules', 'inventory', 'inventoryMaterials', 'menusConsult', 'dailyRecord', 'reports', 'users', 'personal', 'panel']
const SUPERVISOR_ORDER: UseCase[] = ['schedules', 'inventory', 'inventoryMaterials', 'menusConsult', 'dailyRecord', 'reports']

function buildNavItem(useCase: UseCase, role: Rol): NavItem | null {
  const to = NAV_ROUTES[useCase]
  if (!to || !canAccess(useCase, role)) return null

  const labels = NAV_LABELS[useCase]
  const label = role === 'admin' ? labels.admin : labels.supervisor

  return {
    icon: NAV_ICONS[useCase],
    label,
    to,
    useCase,
  }
}

export function getNavForRole(role: Rol): NavItem[] {
  const dashboard: NavItem = { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' }
  const order = role === 'admin' ? ADMIN_ORDER : SUPERVISOR_ORDER
  const items = order.map((useCase) => buildNavItem(useCase, role)).filter((item): item is NavItem => item !== null)
  return [dashboard, ...items]
}

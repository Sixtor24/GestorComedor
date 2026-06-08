import { useState, useEffect } from 'react'
import { createFileRoute, Outlet, redirect, useNavigate, Link } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useUIStore } from '@/store/ui-store'
import { cn } from '@/lib/utils'
import { getNavForRole } from '@/lib/role-access'
import { getUsuarioDisplayName, normalizeUsuarioSesion } from '@/lib/auth-utils'
import { signOut, restoreSession } from '@/lib/auth-service'
import {
  X,
  Info,
  Menu,
  Clock as ClockIcon,
  LogOut,
  UtensilsCrossed,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    const { user, setUser, logout } = useAuthStore.getState()
    if (!user) {
      throw redirect({ to: '/login' })
    }
    const normalized = normalizeUsuarioSesion(user)
    if (!normalized) {
      logout()
      throw redirect({ to: '/login' })
    }
    if (normalized !== user) {
      setUser(normalized)
    }
  },
  component: AuthenticatedLayout,
})

const ROLE_LABELS = {
  admin: 'Administrador',
  supervisor: 'Supervisor',
} as const

function AuthenticatedLayout() {
  const { user, logout } = useAuthStore()
  const { sidebarOpen, toggleSidebar, notificationVisible, notificationMessage, hideNotification } = useUIStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    logout()
    navigate({ to: '/login' })
  }

  useEffect(() => {
    restoreSession().then((sesion) => {
      if (sesion) useAuthStore.getState().setUser(sesion)
    })
  }, [])

  if (!user) return null

  const displayName = getUsuarioDisplayName(user)
  const navItems = getNavForRole(user.rol)
  const showLabels = mobileMenuOpen || sidebarOpen

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-50 flex justify-between items-center px-4 md:px-6 h-14 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2 min-w-0">
          <button
            className="md:hidden p-2 -ml-1 text-slate-600 hover:bg-slate-100 rounded-lg"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Abrir menú"
          >
            <Menu size={20} />
          </button>

          <button
            className="hidden md:flex p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Ocultar menú lateral' : 'Mostrar menú lateral'}
            title={sidebarOpen ? 'Ocultar menú' : 'Mostrar menú'}
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
          </button>

          <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <UtensilsCrossed size={15} className="text-white" />
            </div>
            <div className="min-w-0 hidden sm:block">
              <p className="text-sm font-bold text-primary leading-none truncate">GestorComedor</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Sistema de gestión</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex items-center gap-1.5 text-muted-foreground">
            <ClockIcon size={14} />
            <LiveClock />
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-100">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-primary leading-none">{displayName.split(' ')[0]}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{ROLE_LABELS[user.rol]}</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-muted-foreground hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
              title="Cerrar sesión"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-56px)]">
        <aside
          className={cn(
            'fixed left-0 top-14 h-[calc(100vh-56px)] bg-white border-r border-slate-100 flex flex-col z-40',
            'transition-all duration-300 ease-in-out',
            mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64',
            'md:translate-x-0',
            sidebarOpen ? 'md:w-52' : 'md:w-[4.5rem]'
          )}
        >
          <nav className="flex-1 px-2 md:px-3 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden">
            {showLabels && (
              <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest md:block hidden">
                Navegación
              </p>
            )}
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                title={item.label}
                className={cn(
                  'flex items-center min-w-0 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-primary transition-all group',
                  showLabels ? 'gap-2.5 px-3 py-2.5' : 'justify-center p-2.5 md:p-2.5'
                )}
                activeProps={{
                  className: cn(
                    'flex items-center min-w-0 rounded-lg text-sm font-semibold text-primary bg-primary/5 ring-1 ring-primary/10',
                    showLabels ? 'gap-2.5 px-3 py-2.5' : 'justify-center p-2.5'
                  ),
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <item.icon size={18} className="shrink-0" />
                {showLabels && (
                  <span className="truncate text-[13px] leading-tight">{item.label}</span>
                )}
              </Link>
            ))}
          </nav>

          {showLabels && (
            <div className="px-4 md:px-3 pb-3 pt-3 mt-2 border-t border-slate-100">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Sesión: <span className="font-semibold text-slate-600">{ROLE_LABELS[user.rol]}</span>
              </p>
            </div>
          )}
        </aside>

        <main
          className={cn(
            'flex-1 p-4 md:p-6 overflow-y-auto transition-all duration-300 ease-in-out',
            sidebarOpen ? 'md:ml-52' : 'md:ml-[4.5rem]'
          )}
        >
          {notificationVisible && notificationMessage && (
            <div className="mb-5 bg-blue-50 border border-blue-100 px-4 py-3 flex items-start justify-between gap-3 rounded-xl">
              <div className="flex items-start gap-2.5 text-slate-700">
                <Info size={16} className="text-primary shrink-0 mt-0.5" />
                <span className="text-sm">{notificationMessage}</span>
              </div>
              <button
                onClick={hideNotification}
                className="text-slate-400 hover:text-slate-600 shrink-0 p-0.5"
                aria-label="Cerrar notificación"
              >
                <X size={16} />
              </button>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  )
}

function LiveClock() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <span className="text-sm text-slate-500 font-medium tabular-nums">
      {time.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', hour12: true })}
    </span>
  )
}

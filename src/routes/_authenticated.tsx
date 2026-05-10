import { useState, useEffect } from 'react'
import { createFileRoute, Outlet, redirect, useNavigate, Link } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useUIStore } from '@/store/ui-store'
import {
  LayoutDashboard,
  Package,
  UtensilsCrossed,
  Users,
  BarChart3,
  HelpCircle,
  X,
  Info,
  Menu,
  Bell,
  Clock as ClockIcon,
  Plus,
  LogOut,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (!user) {
      throw redirect({ to: '/login' })
    }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  const { user, logout } = useAuthStore()
  const { notificationVisible, notificationMessage, hideNotification } = useUIStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate({ to: '/login' })
  }

  if (!user) return null

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' as const },
    { icon: Package, label: 'Inventory', to: '/admin/inventory-materials' as const },
    { icon: UtensilsCrossed, label: 'Orders', to: '/admin/menus' as const },
    { icon: Users, label: 'Staffing', to: '/admin/personal' as const },
    { icon: BarChart3, label: 'Reports', to: '/supervisor/reports' as const },
  ]

  const topNavItems = user.role === 'admin'
    ? [
        { label: 'Dashboard', to: '/dashboard' as const },
        { label: 'Admin Panel', to: '/admin/panel' as const },
        { label: 'Inventory', to: '/admin/inventory-materials' as const },
        { label: 'Reports', to: '/supervisor/reports' as const },
      ]
    : [
        { label: 'Dashboard', to: '/dashboard' as const },
        { label: 'Registro', to: '/supervisor/daily-record' as const },
        { label: 'Reports', to: '/supervisor/reports' as const },
      ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-6 h-14 bg-white border-b border-slate-200">
        <div className="flex items-center gap-6">
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
              <UtensilsCrossed size={14} className="text-white" />
            </div>
            <h1 className="text-base font-bold text-primary tracking-tight">
              Sistema de Gestión de Comedor
            </h1>
          </div>
          {/* Top Nav Tabs */}
          <nav className="hidden lg:flex items-center gap-1 ml-4">
            {topNavItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="px-3 py-1.5 text-sm text-muted-foreground hover:text-primary transition-colors rounded"
                activeProps={{
                  className: 'px-3 py-1.5 text-sm text-accent font-semibold border-b-2 border-accent rounded-none',
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-muted-foreground text-sm">
            <ClockIcon size={14} />
            <LiveClock />
          </div>
          <div className="flex items-center gap-2 ml-2">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-primary">{user.name.split(' ')[0]}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                {user.role === 'admin' ? 'SUPERVISING HALL A' : 'En servicio'}
              </p>
            </div>
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user.name.charAt(0)}
            </div>
            <button className="p-1.5 text-muted-foreground hover:text-primary transition-colors">
              <Bell size={18} />
            </button>
            <button onClick={handleLogout} className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors" title="Cerrar sesión">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-56px)]">
        {/* Sidebar */}
        <aside className={`fixed left-0 top-14 h-[calc(100vh-56px)] w-52 bg-white border-r border-slate-100 flex flex-col pt-6 transition-transform z-40 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
          <nav className="flex-1 px-3 space-y-0.5">
            {sidebarItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-primary transition-all"
                activeProps={{
                  className: 'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold text-accent bg-accent/5 border-l-3 border-accent',
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <item.icon size={17} />
                <span className="uppercase text-[11px] tracking-wider font-semibold">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* New Order Button */}
          <div className="px-3 pb-3">
            <button className="w-full flex items-center justify-center gap-2 bg-accent text-white py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-accent/90 transition-all">
              <Plus size={16} />
              New Order
            </button>
          </div>

          {/* Help Center */}
          <div className="px-3 pb-4 border-t border-slate-100 pt-3">
            <a href="#" className="flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-primary text-[11px] uppercase tracking-wider font-semibold">
              <HelpCircle size={17} />
              Help Center
            </a>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 md:ml-52 p-6 overflow-y-auto">
          {/* Notification Bar */}
          {notificationVisible && (
            <div className="mb-6 bg-slate-50 border border-slate-200 px-5 py-3 flex items-center justify-between rounded-lg">
              <div className="flex items-center gap-3 text-slate-700">
                <Info size={16} className="text-primary" />
                <span className="text-sm">{notificationMessage}</span>
              </div>
              <button onClick={hideNotification} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {/* Mobile overlay */}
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
    <span className="text-sm text-slate-500 font-medium">
      {time.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase()}
    </span>
  )
}

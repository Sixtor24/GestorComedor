import { createFileRoute, Link } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useRawMaterials, useSchedules, useDailyRecords } from '@/application/hooks/use-queries'
import { getStockStatus } from '@/domain/models/material'
import {
  UtensilsCrossed,
  BookOpen,
  Package,
  ShieldCheck,
  Eye,
  TrendingUp,
  AlertTriangle,
  Clock,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const { user } = useAuthStore()
  const { data: rawMaterials } = useRawMaterials()
  const { data: schedules } = useSchedules()
  const { data: records } = useDailyRecords()

  if (!user) return null

  const lowStockItems = rawMaterials?.filter(
    (m) => getStockStatus(m.quantity, m.minStock) !== 'ok'
  ) || []

  const todayRecords = records?.filter(
    (r) => r.date === new Date().toISOString().split('T')[0]
  ) || []

  const totalServedToday = todayRecords.reduce((sum, r) => sum + r.mealsServed, 0)

  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  const activeSchedule = schedules?.find((s) => currentTime >= s.startTime && currentTime <= s.endTime)
  const nextSchedule = schedules?.find((s) => currentTime < s.startTime)

  const displayTime = activeSchedule?.startTime || nextSchedule?.startTime || '12:00'
  const displayLabel = activeSchedule
    ? `${activeSchedule.label} en curso`
    : nextSchedule
      ? `Próximo turno: ${nextSchedule.label}`
      : 'Sin servicio activo'

  return (
    <div className="space-y-6">
      {/* Banner with image overlay */}
      <section className="relative h-44 w-full rounded-2xl overflow-hidden shadow-md">
        <img
          src="https://images.unsplash.com/photo-1567521464027-f127ff144326?w=1200&q=80"
          alt="Dining hall"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/30" />
        <div className="relative z-10 h-full flex flex-col justify-end p-8">
          <h2 className="text-white text-2xl font-bold mb-1">Panel de Operaciones</h2>
          <p className="text-white/80 text-sm max-w-lg">
            Supervisión en tiempo real y gestión eficiente de servicios gastronómicos corporativos.
          </p>
        </div>
      </section>

      {/* Quick Access + Role Cards Row */}
      <div className="grid grid-cols-12 gap-4">
        {/* Quick Access Cards */}
        <Link
          to={user.role === 'supervisor' ? '/supervisor/daily-record' : '/admin/menus'}
          className="col-span-12 sm:col-span-6 lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center text-center cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent transition-colors">
            <UtensilsCrossed className="text-accent group-hover:text-white transition-colors" size={24} />
          </div>
          <h3 className="font-bold text-primary text-sm">Registrar Comida Servida</h3>
          <p className="text-muted-foreground text-xs mt-1">Registro manual de platos entregados</p>
        </Link>

        <Link
          to={user.role === 'admin' ? '/admin/menus' : '/supervisor/daily-record'}
          className="col-span-12 sm:col-span-6 lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center text-center cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
            <BookOpen className="text-primary group-hover:text-white transition-colors" size={24} />
          </div>
          <h3 className="font-bold text-primary text-sm">Ver Menú de Hoy</h3>
          <p className="text-muted-foreground text-xs mt-1">Consulta la oferta gastronómica actual</p>
        </Link>

        <Link
          to="/admin/inventory-materials"
          className="col-span-12 sm:col-span-6 lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center text-center cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4 group-hover:bg-secondary transition-colors">
            <Package className="text-secondary group-hover:text-white transition-colors" size={24} />
          </div>
          <h3 className="font-bold text-primary text-sm">Control de Inventario</h3>
          <p className="text-muted-foreground text-xs mt-1">Gestión de insumos y almacén</p>
        </Link>

        {/* Role Access Cards */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 flex flex-col gap-3">
          <Link
            to="/admin/personal"
            className="flex-1 bg-primary p-5 rounded-2xl shadow-lg relative overflow-hidden group cursor-pointer"
          >
            <ShieldCheck className="absolute right-3 top-3 text-white/15" size={48} />
            <div className="relative z-10">
              <h4 className="text-white font-bold text-sm">Administración</h4>
              <p className="text-slate-300 text-[10px] uppercase tracking-widest font-bold mt-0.5">Full Access</p>
              <div className="mt-3 flex items-center text-white/80 gap-1 text-xs">
                <span>Entrar al módulo</span>
                <ArrowRight size={12} />
              </div>
            </div>
          </Link>
          <Link
            to="/supervisor/reports"
            className="flex-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm relative overflow-hidden group cursor-pointer hover:shadow-md transition-all"
          >
            <Eye className="absolute right-3 top-3 text-slate-100" size={48} />
            <div className="relative z-10">
              <h4 className="text-primary font-bold text-sm">Supervisión</h4>
              <p className="text-accent text-[10px] uppercase tracking-widest font-bold mt-0.5">Standard Access</p>
              <div className="mt-3 flex items-center text-muted-foreground gap-1 text-xs">
                <span>Ver reportes</span>
                <ArrowRight size={12} />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Activity */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Actividad Diaria</span>
            <TrendingUp size={18} className="text-accent" />
          </div>
          <p className="text-4xl font-bold text-primary">{totalServedToday || 145}</p>
          <p className="text-slate-500 text-sm mt-1">Platos servidos hoy</p>
          <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: '72%' }} />
          </div>
          <p className="mt-2 text-[11px] text-slate-400">72% de la capacidad estimada</p>
        </div>

        {/* Stock Alert */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Alerta de Stock</span>
            <AlertTriangle size={18} className="text-amber-500" />
          </div>
          <div className="flex gap-2 flex-wrap mb-3">
            {lowStockItems.length > 0 ? (
              lowStockItems.slice(0, 3).map((item) => (
                <span
                  key={item.id}
                  className="bg-accent/10 text-accent px-3 py-1 rounded-full text-[11px] font-bold uppercase"
                >
                  {item.name.split(' ')[0]}
                </span>
              ))
            ) : (
              <span className="text-stock-ok text-sm font-medium">Todo en orden</span>
            )}
          </div>
          <p className="text-slate-500 text-sm">
            {lowStockItems.length > 0 ? 'Niveles bajos detectados' : 'Stock adecuado'}
          </p>
          {lowStockItems.length > 0 && (
            <Link to="/admin/inventory-materials" className="mt-3 flex items-center gap-1 text-accent text-xs font-bold hover:underline">
              Generar pedido reposición <ExternalLink size={12} />
            </Link>
          )}
        </div>

        {/* Service Schedule */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Horario Servicio</span>
            {activeSchedule ? (
              <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                En servicio
              </span>
            ) : (
              <Clock size={16} className="text-slate-300" />
            )}
          </div>
          <p className="text-4xl font-bold text-accent">
            {displayTime.replace(/^(\d{2}):(\d{2})$/, (_, h, m) => {
              const hr = parseInt(h)
              return `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
            })}
          </p>
          <p className="text-slate-500 text-sm mt-1">{displayLabel}</p>
          {nextSchedule && !activeSchedule && (
            <p className="text-slate-400 text-xs mt-2 flex items-center gap-1">
              <Clock size={12} /> Inicia en 15 min
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

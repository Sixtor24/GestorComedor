import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useMenus, useSchedules, useDailyRecords, useAddDailyRecord } from '@/application/hooks/use-queries'
import {
  Save,
  Clock,
  CheckCheck,
  CalendarClock,
  BarChart3,
  TrendingUp,
  Download,
  FileText,
  Calendar,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/supervisor/daily-record')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'supervisor') throw redirect({ to: '/dashboard' })
  },
  component: DailyRecordPage,
})

function DailyRecordPage() {
  const { user } = useAuthStore()
  const { data: menus } = useMenus()
  const { data: schedules } = useSchedules()
  const { data: records } = useDailyRecords()
  const addRecord = useAddDailyRecord()

  const [mealsProduced, setMealsProduced] = useState('')
  const [mealsServed, setMealsServed] = useState('')

  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const today = now.toISOString().split('T')[0]

  const activeSchedule = schedules?.find(s => currentTime >= s.startTime && currentTime <= s.endTime)
  const activeMenu = menus?.find(m => m.type === (activeSchedule?.type || 'lunch'))

  const todayRecords = records?.filter(r => r.date === today) || []
  const totalServed = todayRecords.reduce((s, r) => s + r.mealsServed, 0)
  const totalProduced = todayRecords.reduce((s, r) => s + r.mealsProduced, 0)

  const weeklyData = [65, 120, 95, 145, 130, 40, totalServed || 55]
  const maxWeekly = Math.max(...weeklyData)
  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

  const handleSave = () => {
    if (!mealsProduced || !mealsServed || !user) return
    addRecord.mutate({
      date: today,
      mealType: activeSchedule?.type || 'lunch',
      mealLabel: activeSchedule?.label || 'Almuerzo',
      mealsProduced: Number(mealsProduced),
      mealsServed: Number(mealsServed),
      registeredBy: user.name,
      registeredAt: now.toISOString(),
    })
    setMealsProduced('')
    setMealsServed('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-primary">Panel del Supervisor</h1>
          <p className="text-slate-500 text-sm">Registro diario de comidas y reportes de actividad.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">
            {now.toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
          {activeSchedule && (
            <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              En servicio
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* LEFT: Daily Record */}
        <div className="col-span-12 lg:col-span-7 space-y-5">
          {/* Active Shift */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-primary/80 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Clock size={18} className="text-accent" />
                </div>
                <div>
                  <h2 className="font-bold text-sm">
                    {activeSchedule ? `Turno: ${activeSchedule.label}` : 'Sin turno activo'}
                  </h2>
                  <p className="text-[11px] text-white/70">
                    {activeSchedule ? `${activeSchedule.startTime} – ${activeSchedule.endTime}` : 'Esperando siguiente turno'}
                  </p>
                </div>
              </div>
              <div className="text-right text-white/80 text-xs font-mono">
                {currentTime}
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Today's menu */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-2">
                  <CalendarClock size={13} className="text-primary" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Menú del Turno</span>
                </div>
                {activeMenu ? (
                  <ul className="grid grid-cols-2 gap-1">
                    {activeMenu.dishes.map((d, i) => (
                      <li key={i} className="text-sm text-slate-600 flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-accent" /> {d}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">No hay menú configurado para este turno</p>
                )}
              </div>

              {/* Registration Form */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Comidas Elaboradas</label>
                  <input
                    type="number"
                    value={mealsProduced}
                    onChange={(e) => setMealsProduced(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Comidas Servidas</label>
                  <input
                    type="number"
                    value={mealsServed}
                    onChange={(e) => setMealsServed(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={!mealsProduced || !mealsServed}
                className="w-full bg-accent text-white font-bold py-3 rounded-xl shadow-lg hover:bg-accent/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save size={16} /> Guardar Registro
              </button>
            </div>
          </div>

          {/* History */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-sm font-bold text-primary flex items-center gap-2">
                <CheckCheck size={15} className="text-slate-400" />
                Historial del Día
              </h3>
              <span className="text-[10px] text-slate-400 font-medium">{todayRecords.length} registros</span>
            </div>
            <div className="divide-y divide-slate-50">
              {todayRecords.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-sm">Sin registros hoy aún</div>
              ) : todayRecords.map((r) => (
                <div key={r.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center">
                      <CheckCheck size={15} className="text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-primary">{r.mealLabel}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(r.registeredAt).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })} — {r.registeredBy}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-accent">{r.mealsServed}</p>
                    <p className="text-[10px] text-slate-400">
                      {Math.round((r.mealsServed / r.mealsProduced) * 100)}% eff.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Reports Summary */}
        <div className="col-span-12 lg:col-span-5 space-y-5">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <TrendingUp size={16} className="text-accent mb-2" />
              <p className="text-2xl font-bold text-primary">{totalServed || 0}</p>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Servidos hoy</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <BarChart3 size={16} className="text-primary mb-2" />
              <p className="text-2xl font-bold text-primary">
                {totalProduced > 0 ? Math.round((totalServed / totalProduced) * 100) : 0}%
              </p>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Efectividad</p>
            </div>
          </div>

          {/* Weekly Chart */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-bold text-primary">Actividad Semanal</h4>
              <Calendar size={14} className="text-slate-300" />
            </div>
            <div className="flex items-end gap-2 h-28">
              {weeklyData.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-t-md transition-all ${i === weeklyData.length - 1 ? 'bg-accent' : 'bg-primary/20'}`}
                    style={{ height: `${(v / maxWeekly) * 100}%` }}
                  />
                  <span className="text-[9px] text-slate-400 font-bold">{weekDays[i]}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between text-[10px] text-slate-400">
              <span>Min: {Math.min(...weeklyData)}</span>
              <span>Max: {maxWeekly}</span>
            </div>
          </div>

          {/* Reports List */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-bold text-primary">Reportes</h4>
              <button className="flex items-center gap-1 text-xs text-accent font-bold hover:underline">
                <Download size={12} /> Export
              </button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Reporte Diario', icon: FileText, desc: `${totalServed} comidas / ${totalProduced} producidas` },
                { label: 'Reporte Semanal', icon: BarChart3, desc: `${weeklyData.reduce((a, b) => a + b, 0)} total semana` },
                { label: 'Reporte Mensual', icon: Calendar, desc: '~1,240 estimado mes' },
              ].map((report) => (
                <div key={report.label} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <report.icon size={14} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-primary">{report.label}</p>
                    <p className="text-[10px] text-slate-400">{report.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Support */}
          <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={14} className="text-primary" />
              <p className="font-bold text-xs text-primary">Soporte Técnico</p>
            </div>
            <p className="text-[11px] text-slate-500">¿Problemas con el registro? Contacte al administrador.</p>
            <p className="mt-2 font-bold text-xs text-primary">Ext: 4055</p>
          </div>
        </div>
      </div>
    </div>
  )
}

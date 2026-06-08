import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { requireUseCase } from '@/lib/role-access'
import { useUIStore } from '@/store/ui-store'
import {
  useMenus,
  useHorarios,
  useRegistrosComida,
  useAddRegistroComida,
} from '@/application/hooks/use-queries'
import { exportResumenReporteCsv } from '@/lib/export-utils'
import { getWeeklyServed, toRegistrosEnriquecidos } from '@/lib/report-utils'
import { platosFromDescripcion } from '@/lib/er-helpers'
import { TIPO_COMIDA_LABELS } from '@/domain/models/tipo-comida'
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
  beforeLoad: () => requireUseCase('dailyRecord'),
  component: DailyRecordPage,
})

function DailyRecordPage() {
  const { user } = useAuthStore()
  const { showNotification } = useUIStore()
  const { data: menus } = useMenus()
  const { data: horarios } = useHorarios()
  const { data: registros } = useRegistrosComida()
  const addRegistro = useAddRegistroComida()

  const [cantidad, setCantidad] = useState('')
  const [departamento, setDepartamento] = useState('')

  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const today = now.toISOString().split('T')[0]

  const activeHorario = horarios?.find(
    (h) => h.estado === 'activo' && currentTime >= h.horaInicio && currentTime <= h.horaFin
  )
  const activeMenu = menus?.find((m) => m.tipoComida === (activeHorario?.tipoComida || 'almuerzo'))

  const registrosEnriquecidos = toRegistrosEnriquecidos(registros || [], menus || [], horarios || [])
  const todayRecords = registrosEnriquecidos.filter((r) => r.fecha === today)
  const totalServed = todayRecords.reduce((s, r) => s + r.cantidad, 0)

  const weeklyData = getWeeklyServed(registrosEnriquecidos, now)
  const maxWeekly = Math.max(...weeklyData, 1)
  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

  const handleSave = () => {
    if (!cantidad || !departamento || !user) return
    const horario = activeHorario || horarios?.find((h) => h.tipoComida === 'almuerzo')
    const menu = activeMenu || menus?.find((m) => m.tipoComida === (horario?.tipoComida || 'almuerzo'))
    if (!horario || !menu || !user.idPersonal) return

    addRegistro.mutate(
      {
        idMenu: menu.idMenu,
        idPersonal: user.idPersonal,
        departamentoPersonal: departamento,
        cantidad: Number(cantidad),
        idHorario: horario.idHorario,
        fechaRegistro: today,
      },
      {
        onSuccess: () => {
          showNotification('Registro guardado en control diario (S3).')
        },
      }
    )
    setCantidad('')
    setDepartamento('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Panel del Supervisor</h1>
          <p className="text-slate-500 text-sm">Registro diario de comidas y reportes de actividad.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-xs text-slate-400">
            {now.toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
          {activeHorario && (
            <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              En servicio
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-primary/80 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Clock size={18} className="text-accent" />
                </div>
                <div>
                  <h2 className="font-bold text-sm">
                    {activeHorario
                      ? `Turno: ${TIPO_COMIDA_LABELS[activeHorario.tipoComida]}`
                      : 'Sin turno activo'}
                  </h2>
                  <p className="text-[11px] text-white/70">
                    {activeHorario
                      ? `${activeHorario.horaInicio} – ${activeHorario.horaFin}`
                      : 'Esperando siguiente turno'}
                  </p>
                </div>
              </div>
              <div className="text-right text-white/80 text-xs font-mono">{currentTime}</div>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-2">
                  <CalendarClock size={13} className="text-primary" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Menú del Turno
                  </span>
                </div>
                {activeMenu ? (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {platosFromDescripcion(activeMenu.descripcion).map((d, i) => (
                      <li key={i} className="text-sm text-slate-600 flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-accent" /> {d}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">No hay menú configurado para este turno</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Cantidad servida
                  </label>
                  <input
                    type="number"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Departamento
                  </label>
                  <input
                    type="text"
                    value={departamento}
                    onChange={(e) => setDepartamento(e.target.value)}
                    placeholder="Ej. Operaciones"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={!cantidad || !departamento}
                className="w-full bg-accent text-white font-bold py-3 rounded-xl shadow-lg hover:bg-accent/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save size={16} /> Guardar Registro
              </button>
            </div>
          </div>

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
              ) : (
                todayRecords.map((r) => (
                  <div
                    key={r.idRegistro}
                    className="px-6 py-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center">
                        <CheckCheck size={15} className="text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-primary">
                          {TIPO_COMIDA_LABELS[r.tipoComida]} — {r.departamentoPersonal}
                        </p>
                        <p className="text-[11px] text-slate-400">{r.nombreMenu}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-accent">{r.cantidad}</p>
                      <p className="text-[10px] text-slate-400">comidas</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <TrendingUp size={16} className="text-accent mb-2" />
              <p className="text-2xl font-bold text-primary">{totalServed || 0}</p>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Servidas hoy</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <BarChart3 size={16} className="text-primary mb-2" />
              <p className="text-2xl font-bold text-primary">{todayRecords.length}</p>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Registros</p>
            </div>
          </div>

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
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-bold text-primary">Reportes</h4>
              <button
                onClick={() =>
                  exportResumenReporteCsv(registrosEnriquecidos, 'diario', user?.idUsuario)
                }
                className="flex items-center gap-1 text-xs text-accent font-bold hover:underline"
              >
                <Download size={12} /> Exportar
              </button>
            </div>
            <div className="space-y-3">
              {[
                {
                  label: 'Reporte Diario',
                  icon: FileText,
                  desc: `${totalServed} comidas registradas`,
                  type: 'diario' as const,
                },
                {
                  label: 'Reporte Semanal',
                  icon: BarChart3,
                  desc: `${weeklyData.reduce((a, b) => a + b, 0)} total semana`,
                  type: 'semanal' as const,
                },
                {
                  label: 'Reporte Mensual',
                  icon: Calendar,
                  desc: 'Consolidado del mes',
                  type: 'mensual' as const,
                },
              ].map((report) => (
                <button
                  key={report.label}
                  type="button"
                  onClick={() =>
                    exportResumenReporteCsv(registrosEnriquecidos, report.type, user?.idUsuario)
                  }
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <report.icon size={14} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-primary">{report.label}</p>
                    <p className="text-[10px] text-slate-400">{report.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

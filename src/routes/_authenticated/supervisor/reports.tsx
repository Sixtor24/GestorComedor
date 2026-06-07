import { createFileRoute } from '@tanstack/react-router'
import { requireUseCase } from '@/lib/role-access'
import { useAuthStore } from '@/store/auth-store'
import { useRegistrosComida, useMenus, useHorarios } from '@/application/hooks/use-queries'
import { exportResumenReporteCsv } from '@/lib/export-utils'
import {
  getWeeklyServed,
  getMonthlyTotal,
  getYesterdayServed,
  getPreviousWeekTotal,
  getPreviousMonthTotal,
  percentChange,
  toRegistrosEnriquecidos,
  WEEK_DAY_LABELS,
} from '@/lib/report-utils'
import {
  FileText,
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/supervisor/reports')({
  beforeLoad: () => requireUseCase('reports'),
  component: ReportsPage,
})

function formatDelta(value: number | null) {
  if (value === null) return { text: 'Sin datos previos', positive: true, icon: Minus }
  if (value > 0) return { text: `+${value}% vs período anterior`, positive: true, icon: ArrowUpRight }
  if (value < 0) return { text: `${value}% vs período anterior`, positive: false, icon: ArrowDownRight }
  return { text: 'Sin cambio', positive: true, icon: Minus }
}

function ReportsPage() {
  const { user } = useAuthStore()
  const { data: registros = [] } = useRegistrosComida()
  const { data: menus = [] } = useMenus()
  const { data: horarios = [] } = useHorarios()
  const now = new Date()
  const today = now.toISOString().split('T')[0]

  const registrosEnriquecidos = toRegistrosEnriquecidos(registros, menus, horarios)
  const todayRecords = registrosEnriquecidos.filter((r) => r.fecha === today)
  const totalServed = todayRecords.reduce((s, r) => s + r.cantidad, 0)

  const weeklyData = getWeeklyServed(registrosEnriquecidos, now)
  const maxWeekly = Math.max(...weeklyData, 1)
  const weeklyTotal = weeklyData.reduce((a, b) => a + b, 0)

  const monthlyTotal = getMonthlyTotal(registrosEnriquecidos, now)
  const yesterdayServed = getYesterdayServed(registrosEnriquecidos, now)
  const previousWeekTotal = getPreviousWeekTotal(registrosEnriquecidos, now)
  const previousMonthTotal = getPreviousMonthTotal(registrosEnriquecidos, now)

  const dailyDelta = formatDelta(percentChange(totalServed, yesterdayServed))
  const weeklyDelta = formatDelta(percentChange(weeklyTotal, previousWeekTotal))
  const monthlyDelta = formatDelta(percentChange(monthlyTotal, previousMonthTotal))

  const handleExport = (type: 'diario' | 'semanal' | 'mensual') => {
    exportResumenReporteCsv(registrosEnriquecidos, type, user?.idUsuario)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Reportes Ejecutivos</h1>
          <p className="text-slate-500 text-sm">Resúmenes calculados desde registro_comida del sistema.</p>
        </div>
        <button
          onClick={() => handleExport('semanal')}
          className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-primary hover:bg-slate-50 w-full sm:w-auto shrink-0"
        >
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Servidas Hoy</span>
            <TrendingUp size={14} className="text-accent" />
          </div>
          <p className="text-3xl font-bold text-primary">{totalServed}</p>
          <p
            className={`text-[10px] font-bold flex items-center gap-0.5 mt-1 ${dailyDelta.positive ? 'text-green-600' : 'text-red-500'}`}
          >
            <dailyDelta.icon size={10} /> {dailyDelta.text}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Registros Hoy</span>
            <BarChart3 size={14} className="text-primary" />
          </div>
          <p className="text-3xl font-bold text-primary">{todayRecords.length}</p>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Por departamento / turno</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Semanal</span>
            <FileText size={14} className="text-green-500" />
          </div>
          <p className="text-3xl font-bold text-green-600">{weeklyTotal}</p>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Comidas esta semana</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mensual</span>
            <Calendar size={14} className="text-accent" />
          </div>
          <p className="text-3xl font-bold text-primary">{monthlyTotal}</p>
          <p
            className={`text-[10px] font-bold flex items-center gap-0.5 mt-1 ${monthlyDelta.positive ? 'text-green-600' : 'text-red-500'}`}
          >
            <monthlyDelta.icon size={10} /> {monthlyDelta.text}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-primary text-sm">Actividad Semanal</h3>
              <p className="text-[11px] text-slate-400">Comidas registradas por día</p>
            </div>
          </div>
          <div className="flex items-end gap-3 h-40">
            {weeklyData.map((value, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-500">{value}</span>
                <div
                  className={`w-full rounded-lg transition-all ${index === weeklyData.length - 1 ? 'bg-accent shadow-md shadow-accent/20' : 'bg-primary/15'}`}
                  style={{ height: `${Math.max((value / maxWeekly) * 100, value > 0 ? 8 : 2)}%` }}
                />
                <span
                  className={`text-[10px] font-bold ${index === weeklyData.length - 1 ? 'text-accent' : 'text-slate-400'}`}
                >
                  {WEEK_DAY_LABELS[index]}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
            <p className="text-xs text-slate-500">
              Total semanal: <span className="font-bold text-primary">{weeklyTotal}</span> comidas
            </p>
            <p
              className={`text-xs font-medium flex items-center gap-1 ${weeklyDelta.positive ? 'text-green-600' : 'text-red-500'}`}
            >
              <weeklyDelta.icon size={12} /> {weeklyDelta.text}
            </p>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
            <Calendar className="absolute -right-2 -top-2 text-slate-50" size={64} />
            <div className="relative z-10">
              <h4 className="text-[10px] font-bold text-accent uppercase tracking-widest mb-3">Reporte Diario</h4>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Registros:</span>
                  <span className="font-bold text-primary">{todayRecords.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Comidas:</span>
                  <span className="font-bold text-primary">{totalServed}</span>
                </div>
              </div>
              <button
                onClick={() => handleExport('diario')}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-primary px-3 py-2.5 rounded-xl hover:bg-primary/90 transition-all"
              >
                <FileText size={13} /> Exportar CSV
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-bold text-accent uppercase tracking-widest mb-3">Reporte Mensual</h4>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-primary">{monthlyTotal}</span>
              <span className="text-xs text-slate-400">comidas</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">Consolidado del mes en curso.</p>
            <button
              onClick={() => handleExport('mensual')}
              className="w-full flex items-center justify-center gap-2 text-xs font-bold text-primary border border-slate-200 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-all"
            >
              <Download size={13} /> Descargar CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

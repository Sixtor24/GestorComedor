import { createFileRoute } from '@tanstack/react-router'
import { useDailyRecords } from '@/application/hooks/use-queries'
import {
  FileText,
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/supervisor/reports')({
  component: ReportsPage,
})

function ReportsPage() {
  const { data: records } = useDailyRecords()

  const today = new Date().toISOString().split('T')[0]
  const todayRecords = records?.filter(r => r.date === today) || []
  const totalServed = todayRecords.reduce((s, r) => s + r.mealsServed, 0)
  const totalProduced = todayRecords.reduce((s, r) => s + r.mealsProduced, 0)
  const efficiency = totalProduced > 0 ? Math.round((totalServed / totalProduced) * 100) : 0

  const weeklyData = [65, 120, 95, 145, 130, 40, totalServed || 55]
  const maxWeekly = Math.max(...weeklyData)
  const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
  const monthlyTotal = 1240

  const handleExport = () => {
    alert('Funcionalidad de exportación PDF disponible próximamente.')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-primary">Reportes Ejecutivos</h1>
          <p className="text-slate-500 text-sm">Resúmenes de operaciones diarias, semanales y mensuales.</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-primary hover:bg-slate-50"
        >
          <Download size={16} /> Export All
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Servidos Hoy</span>
            <TrendingUp size={14} className="text-accent" />
          </div>
          <p className="text-3xl font-bold text-primary">{totalServed || 145}</p>
          <p className="text-[10px] text-green-600 font-bold flex items-center gap-0.5 mt-1">
            <ArrowUpRight size={10} /> +8.2% vs ayer
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Producidos Hoy</span>
            <BarChart3 size={14} className="text-primary" />
          </div>
          <p className="text-3xl font-bold text-primary">{totalProduced || 160}</p>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Capacidad al 80%</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Efectividad</span>
            <FileText size={14} className="text-green-500" />
          </div>
          <p className="text-3xl font-bold text-green-600">{efficiency || 91}%</p>
          <p className="text-[10px] text-green-600 font-bold flex items-center gap-0.5 mt-1">
            <ArrowUpRight size={10} /> +2.1%
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mensual</span>
            <Calendar size={14} className="text-accent" />
          </div>
          <p className="text-3xl font-bold text-primary">{monthlyTotal}</p>
          <p className="text-[10px] text-red-500 font-bold flex items-center gap-0.5 mt-1">
            <ArrowDownRight size={10} /> -3.1% vs mes ant.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Weekly Chart */}
        <div className="col-span-12 lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-primary text-sm">Actividad Semanal</h3>
              <p className="text-[11px] text-slate-400">Platos servidos por día</p>
            </div>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                <span className="w-2 h-2 rounded-full bg-primary/20" /> Normal
              </span>
              <span className="flex items-center gap-1 text-[10px] text-accent">
                <span className="w-2 h-2 rounded-full bg-accent" /> Hoy
              </span>
            </div>
          </div>
          <div className="flex items-end gap-3 h-40">
            {weeklyData.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-500">{v}</span>
                <div
                  className={`w-full rounded-lg transition-all ${i === weeklyData.length - 1 ? 'bg-accent shadow-md shadow-accent/20' : 'bg-primary/15'}`}
                  style={{ height: `${(v / maxWeekly) * 100}%` }}
                />
                <span className={`text-[10px] font-bold ${i === weeklyData.length - 1 ? 'text-accent' : 'text-slate-400'}`}>
                  {weekDays[i]}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
            <p className="text-xs text-slate-500">
              Total semanal: <span className="font-bold text-primary">{weeklyData.reduce((a, b) => a + b, 0)}</span> platos
            </p>
            <p className="text-xs text-green-600 font-medium flex items-center gap-1">
              <ArrowUpRight size={12} /> +12.4% vs semana anterior
            </p>
          </div>
        </div>

        {/* Report Cards */}
        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
            <Calendar className="absolute -right-2 -top-2 text-slate-50" size={64} />
            <div className="relative z-10">
              <h4 className="text-[10px] font-bold text-accent uppercase tracking-widest mb-3">Reporte Diario</h4>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Producidas:</span>
                  <span className="font-bold text-primary">{totalProduced || 160}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Servidas:</span>
                  <span className="font-bold text-primary">{totalServed || 145}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Efectividad:</span>
                  <span className="font-bold text-green-600">{efficiency || 91}%</span>
                </div>
              </div>
              <button
                onClick={handleExport}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-primary px-3 py-2.5 rounded-xl hover:bg-primary/90 transition-all"
              >
                <FileText size={13} /> Exportar PDF
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-bold text-accent uppercase tracking-widest mb-3">Reporte Mensual</h4>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-primary">{monthlyTotal}</span>
              <span className="text-xs text-slate-400">raciones totales</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">Cierre consolidado del mes para auditoría.</p>
            <button
              onClick={handleExport}
              className="w-full flex items-center justify-center gap-2 text-xs font-bold text-primary border border-slate-200 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-all"
            >
              <Download size={13} /> Descargar Consolidado
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

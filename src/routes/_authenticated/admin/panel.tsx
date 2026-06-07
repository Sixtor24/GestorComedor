import { createFileRoute, redirect, Link } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import {
  usePersonalEmpresa,
  usePersonalComedor,
  useMateriaPrimaInventario,
  useMenus,
  useHorarios,
  useRegistrosComida,
} from '@/application/hooks/use-queries'
import { getEstadoStock } from '@/domain/models/materia-prima'
import { exportResumenReporteCsv } from '@/lib/export-utils'
import { toRegistrosEnriquecidos } from '@/lib/report-utils'
import { platosFromDescripcion } from '@/lib/er-helpers'
import { TIPO_COMIDA_ICON } from '@/lib/tipo-comida-ui'
import { TIPO_COMIDA_LABELS } from '@/domain/models/tipo-comida'
import { Users, Download, UtensilsCrossed } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/panel')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.rol !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: AdminPanelPage,
})

function AdminPanelPage() {
  const { data: employees } = usePersonalEmpresa()
  const { data: workers } = usePersonalComedor()
  const { data: inventario } = useMateriaPrimaInventario()
  const { data: menus } = useMenus()
  const { data: horarios } = useHorarios()
  const { data: registros = [] } = useRegistrosComida()

  const registrosEnriquecidos = toRegistrosEnriquecidos(registros, menus || [], horarios || [])
  const today = new Date().toISOString().split('T')[0]
  const lowStock = inventario?.filter((m) => getEstadoStock(m.stockActual, m.stockMinimo) !== 'ok') || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Panel de Administrador</h1>
          <p className="text-slate-500 text-sm">Resumen operativo alineado al esquema ER.</p>
        </div>
        <button
          onClick={() => exportResumenReporteCsv(registrosEnriquecidos, 'semanal')}
          className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-primary hover:bg-slate-50 w-full sm:w-auto shrink-0"
        >
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <Users size={18} className="text-primary" />
              <h2 className="font-bold text-primary">Personal</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Empresa ({employees?.length || 0})</p>
                <ul className="space-y-1 text-sm">
                  {employees?.slice(0, 4).map((e) => (
                    <li key={e.idPersonal} className="text-slate-600">{e.nombresApellidos} — {e.cargo}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Comedor ({workers?.length || 0})</p>
                <ul className="space-y-1 text-sm">
                  {workers?.slice(0, 4).map((w) => (
                    <li key={w.idPersonal} className="text-slate-600">{w.nombresApellidos} — {w.cargo}</li>
                  ))}
                </ul>
              </div>
            </div>
            <Link to="/admin/personal" className="inline-block mt-4 text-xs font-bold text-accent hover:underline">
              Gestionar personal →
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="font-bold text-primary mb-4">Inventario (alertas)</h2>
            {lowStock.length === 0 ? (
              <p className="text-sm text-stock-ok">Stock en niveles normales.</p>
            ) : (
              <ul className="space-y-2">
                {lowStock.map((m) => (
                  <li key={m.idMateriaPrima} className="text-sm text-slate-600 flex justify-between">
                    <span>{m.nombre}</span>
                    <span className="font-mono">{m.stockActual} / min {m.stockMinimo}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/admin/inventory-food" className="inline-block mt-4 text-xs font-bold text-accent hover:underline">
              Ver materia prima →
            </Link>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-20">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-primary text-sm">Consulta de Menús</h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase">{today}</span>
            </div>
            <div className="space-y-3 mb-4">
              {menus?.map((menu) => {
                const Icon = TIPO_COMIDA_ICON[menu.tipoComida] || UtensilsCrossed
                const plato = platosFromDescripcion(menu.descripcion)[0]
                return (
                  <div key={menu.idMenu} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon size={14} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">{TIPO_COMIDA_LABELS[menu.tipoComida]}</p>
                      <p className="text-sm font-medium text-primary">{plato}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <Link to="/admin/menus" className="w-full py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-primary hover:bg-slate-50 transition-colors flex items-center justify-center">
              Ver Menús del Día
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

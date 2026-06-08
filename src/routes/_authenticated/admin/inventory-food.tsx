import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { requireUseCase } from '@/lib/role-access'
import {
  useMateriaPrimaInventario,
  useAddMateriaPrima,
  useMovimientos,
  useAddMovimiento,
} from '@/application/hooks/use-queries'
import { getEstadoStock, TipoItem } from '@/domain/models/materia-prima'
import { TipoMovimiento } from '@/domain/models/movimiento'
import { applyStockDelta } from '@/lib/er-helpers'
import {
  Plus,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Package,
  History,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/inventory-food')({
  beforeLoad: () => requireUseCase('inventory'),
  component: () => <InventoryPage tipoItem="alimento" title="Materia Prima (Alimentos)" subtitle="Inventario de alimentos e ingredientes para elaboración." addLabel="Agregar alimento" />,
})

const MOVEMENT_LABELS: Record<TipoMovimiento, string> = {
  entrada: 'Entrada',
  salida: 'Salida',
  ajuste: 'Ajuste',
}

interface InventoryPageProps {
  tipoItem: TipoItem
  title: string
  subtitle: string
  addLabel: string
}

export function InventoryPage({ tipoItem, title, subtitle, addLabel }: InventoryPageProps) {
  const { user } = useAuthStore()
  const { data: inventario, isLoading } = useMateriaPrimaInventario(tipoItem)
  const { data: movimientos, isLoading: loadingMovimientos } = useMovimientos()
  const addMateriaPrima = useAddMateriaPrima()
  const addMovimiento = useAddMovimiento()

  const [activeTab, setActiveTab] = useState<'stock' | 'movements' | 'entry'>('stock')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    categoria: '',
    stockInicial: 0,
    stockMinimo: 0,
    requiereRefrigeracion: false,
  })
  const [entryForm, setEntryForm] = useState({
    idMateriaPrima: '',
    cantidad: '',
    motivo: '',
    tipoMovimiento: 'entrada' as TipoMovimiento,
  })

  const materialMap = useMemo(
    () => new Map(inventario?.map((item) => [item.idMateriaPrima, item]) || []),
    [inventario]
  )

  const handleAdd = () => {
    if (!user || !form.codigo || !form.nombre) return
    addMateriaPrima.mutate({
      data: {
        nombre: form.nombre,
        codigo: Number(form.codigo),
        descripcion: form.descripcion || form.nombre,
        categoria: form.categoria || 'General',
        fechaVencimiento: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
        requiereRefrigeracion: form.requiereRefrigeracion,
        tipoItem,
      },
      idUsuario: user.idUsuario,
      stockInicial: form.stockInicial,
      stockMinimo: form.stockMinimo,
    })
    setForm({
      codigo: '',
      nombre: '',
      descripcion: '',
      categoria: '',
      stockInicial: 0,
      stockMinimo: 0,
      requiereRefrigeracion: false,
    })
    setShowForm(false)
  }

  const handleManualMovement = () => {
    if (!user || !entryForm.idMateriaPrima || !entryForm.cantidad || !entryForm.motivo) return
    const material = materialMap.get(Number(entryForm.idMateriaPrima))
    if (!material) return

    const cantidad = Number(entryForm.cantidad)
    const stock = applyStockDelta(material.stockActual, cantidad, entryForm.tipoMovimiento)

    addMovimiento.mutate({
      movement: {
        idUsuario: user.idUsuario,
        tipoMovimiento: entryForm.tipoMovimiento,
        cantidad: stock.cantidad,
        stockAnterior: stock.stockAnterior,
        stockNuevo: stock.stockNuevo,
        fechaMovimiento: new Date().toISOString().split('T')[0],
        motivo: entryForm.motivo,
      },
      idMateriaPrima: material.idMateriaPrima,
    })

    setEntryForm({ idMateriaPrima: '', cantidad: '', motivo: '', tipoMovimiento: 'entrada' })
    setActiveTab('movements')
  }

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'ok') return <CheckCircle size={16} className="text-stock-ok" />
    if (status === 'bajo') return <AlertTriangle size={16} className="text-stock-low" />
    return <XCircle size={16} className="text-stock-critical" />
  }

  const MovementIcon = ({ type }: { type: TipoMovimiento }) => {
    if (type === 'entrada') return <ArrowDownLeft size={14} className="text-green-600" />
    if (type === 'salida') return <ArrowUpRight size={14} className="text-red-500" />
    return <RefreshCw size={14} className="text-amber-500" />
  }

  const menuMovements = movimientos?.filter((m) => m.motivo.includes('menú planificado')).length || 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-primary">{title}</h1>
          <p className="text-slate-500 text-sm">{subtitle}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-accent text-white rounded-xl text-sm font-bold shrink-0 w-full sm:w-auto"
        >
          <Plus size={16} /> {addLabel}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="p-4 bg-green-50 rounded-xl border border-green-100">
          <div className="text-[10px] font-bold text-green-700 uppercase tracking-wider">Items</div>
          <div className="text-2xl font-bold text-primary">{inventario?.length || 0}</div>
        </div>
        <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
          <div className="text-[10px] font-bold text-primary uppercase tracking-wider">Movimientos</div>
          <div className="text-2xl font-bold text-primary">{movimientos?.length || 0}</div>
        </div>
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Por menú (S2)</div>
          <div className="text-2xl font-bold text-primary">{menuMovements}</div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-100 overflow-x-auto pb-px -mx-1 px-1">
        {[
          { id: 'stock' as const, label: 'Stock actual', icon: Package },
          { id: 'movements' as const, label: 'Historial', icon: History },
          { id: 'entry' as const, label: 'Registrar movimiento', icon: Plus },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors shrink-0 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-accent text-accent'
                : 'border-transparent text-slate-500 hover:text-primary'
            }`}
          >
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>

      {showForm && activeTab === 'stock' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-sm mb-3">Nueva materia prima</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input placeholder="Código" value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Categoría" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="number" placeholder="Stock inicial" value={form.stockInicial || ''} onChange={(e) => setForm({ ...form, stockInicial: Number(e.target.value) })} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="number" placeholder="Stock mín." value={form.stockMinimo || ''} onChange={(e) => setForm({ ...form, stockMinimo: Number(e.target.value) })} className="px-3 py-2 border rounded-lg text-sm" />
            <button onClick={handleAdd} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold">Guardar</button>
          </div>
        </div>
      )}

      {activeTab === 'stock' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-4 sm:px-6 py-3 font-semibold text-muted-foreground">Ingrediente</th>
                <th className="px-4 sm:px-6 py-3 font-semibold text-muted-foreground">Categoría</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground text-right">Stock</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground text-center">Alerta</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={4} className="px-6 py-4 text-center text-muted-foreground">Cargando...</td></tr>
              ) : inventario?.map((m) => {
                const status = getEstadoStock(m.stockActual, m.stockMinimo)
                return (
                  <tr key={m.idMateriaPrima} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-primary">{m.nombre}</td>
                    <td className="px-6 py-3 text-slate-500">{m.categoria}</td>
                    <td className="px-6 py-3 text-right font-mono">{m.stockActual}</td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex justify-center"><StatusIcon status={status} /></div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {activeTab === 'movements' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Fecha</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Ingrediente</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Tipo</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground text-right">Cantidad</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground text-right">Stock</th>
                <th className="px-6 py-3 font-semibold text-muted-foreground">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loadingMovimientos ? (
                <tr><td colSpan={6} className="px-6 py-4 text-center text-muted-foreground">Cargando...</td></tr>
              ) : movimientos?.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-4 text-center text-muted-foreground">Sin movimientos</td></tr>
              ) : movimientos?.map((movement) => {
                const material = materialMap.get(movement.idMateriaPrima ?? 0)
                return (
                  <tr key={movement.idMovimiento} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-slate-500">{movement.fechaMovimiento}</td>
                    <td className="px-6 py-3 font-medium text-primary">{material?.nombre || '—'}</td>
                    <td className="px-6 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase">
                        <MovementIcon type={movement.tipoMovimiento} />
                        {MOVEMENT_LABELS[movement.tipoMovimiento]}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right font-mono">
                      {movement.tipoMovimiento === 'salida' ? '-' : '+'}{movement.cantidad}
                    </td>
                    <td className="px-6 py-3 text-right font-mono text-slate-500">
                      {movement.stockAnterior} → {movement.stockNuevo}
                    </td>
                    <td className="px-6 py-3 text-slate-500 max-w-xs truncate" title={movement.motivo}>
                      {movement.motivo}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {activeTab === 'entry' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm max-w-xl">
          <h3 className="font-semibold text-primary mb-1">Registrar movimiento manual</h3>
          <p className="text-sm text-slate-500 mb-4">
            Las salidas automáticas se generan al guardar menús (S2).
          </p>
          <div className="space-y-3">
            <select
              value={entryForm.idMateriaPrima}
              onChange={(e) => setEntryForm({ ...entryForm, idMateriaPrima: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Seleccionar materia prima</option>
              {inventario?.map((item) => (
                <option key={item.idMateriaPrima} value={item.idMateriaPrima}>
                  {item.nombre} ({item.stockActual})
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={entryForm.tipoMovimiento}
                onChange={(e) => setEntryForm({ ...entryForm, tipoMovimiento: e.target.value as TipoMovimiento })}
                className="px-3 py-2 border rounded-lg text-sm"
              >
                <option value="entrada">Entrada</option>
                <option value="salida">Salida</option>
                <option value="ajuste">Ajuste</option>
              </select>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Cantidad"
                value={entryForm.cantidad}
                onChange={(e) => setEntryForm({ ...entryForm, cantidad: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <input
              placeholder="Motivo"
              value={entryForm.motivo}
              onChange={(e) => setEntryForm({ ...entryForm, motivo: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
            <button
              onClick={handleManualMovement}
              disabled={addMovimiento.isPending}
              className="w-full px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-bold disabled:opacity-50"
            >
              {addMovimiento.isPending ? 'Guardando...' : 'Registrar movimiento'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

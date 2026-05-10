import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useRawMaterials, useAddRawMaterial } from '@/application/hooks/use-queries'
import { getStockStatus } from '@/domain/models/material'
import { Plus, CheckCircle, AlertTriangle, XCircle } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/inventory-food')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: InventoryFoodPage,
})

function InventoryFoodPage() {
  const { data: rawMaterials, isLoading } = useRawMaterials()
  const addRawMaterial = useAddRawMaterial()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ code: '', name: '', quantity: 0, unit: 'kg', minStock: 0 })

  const handleAdd = () => {
    if (!form.code || !form.name) return
    addRawMaterial.mutate(form)
    setForm({ code: '', name: '', quantity: 0, unit: 'kg', minStock: 0 })
    setShowForm(false)
  }

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'ok') return <CheckCircle size={16} className="text-stock-ok" />
    if (status === 'low') return <AlertTriangle size={16} className="text-stock-low" />
    return <XCircle size={16} className="text-stock-critical" />
  }

  const totalWeight = rawMaterials?.filter(m => m.unit === 'kg').reduce((s, m) => s + m.quantity, 0) || 0
  const totalLiquid = rawMaterials?.filter(m => m.unit === 'L').reduce((s, m) => s + m.quantity, 0) || 0

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-primary">Materia Prima</h1>
          <p className="text-slate-500 text-sm">Gestión de ingredientes y alimentos.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl text-sm font-bold"
        >
          <Plus size={16} /> Agregar Ingrediente
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-accent/5 rounded-xl border border-accent/20">
          <div className="text-[10px] font-bold text-accent uppercase tracking-wider">Peso Total</div>
          <div className="text-2xl font-bold text-primary">{totalWeight.toFixed(1)} <span className="text-sm font-normal">kg</span></div>
        </div>
        <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
          <div className="text-[10px] font-bold text-primary uppercase tracking-wider">Líquidos Total</div>
          <div className="text-2xl font-bold text-primary">{totalLiquid.toFixed(1)} <span className="text-sm font-normal">L</span></div>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-sm mb-3">Nuevo Ingrediente</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <input placeholder="Código" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="number" placeholder="Cantidad" value={form.quantity || ''} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} className="px-3 py-2 border rounded-lg text-sm" />
            <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
              <option value="kg">kg</option>
              <option value="L">L</option>
              <option value="unidades">unidades</option>
            </select>
            <button onClick={handleAdd} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold">Guardar</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 font-semibold text-muted-foreground">Ingrediente</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground text-right">Cantidad</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground text-center">Alerta</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr><td colSpan={3} className="px-6 py-4 text-center text-muted-foreground">Cargando...</td></tr>
            ) : rawMaterials?.map((m) => {
              const status = getStockStatus(m.quantity, m.minStock)
              return (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium text-primary">{m.name}</td>
                  <td className="px-6 py-3 text-right font-mono">{m.quantity} {m.unit}</td>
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
  )
}

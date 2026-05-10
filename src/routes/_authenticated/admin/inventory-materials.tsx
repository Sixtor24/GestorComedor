import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useMaterials, useAddMaterial } from '@/application/hooks/use-queries'
import { getStockStatus } from '@/domain/models/material'
import { Plus } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/inventory-materials')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: InventoryMaterialsPage,
})

function InventoryMaterialsPage() {
  const { data: materials, isLoading } = useMaterials()
  const addMaterial = useAddMaterial()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ code: '', name: '', stock: 0, minStock: 0, unit: 'unidades' })

  const handleAdd = () => {
    if (!form.code || !form.name) return
    addMaterial.mutate(form)
    setForm({ code: '', name: '', stock: 0, minStock: 0, unit: 'unidades' })
    setShowForm(false)
  }

  const statusColor = (status: string) => {
    if (status === 'ok') return 'bg-stock-ok'
    if (status === 'low') return 'bg-stock-low'
    return 'bg-stock-critical'
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-primary">Inventario de Materiales</h1>
          <p className="text-slate-500 text-sm">Gestión de insumos de limpieza y operación.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl text-sm font-bold"
        >
          <Plus size={16} /> Agregar Material
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-sm mb-3">Nuevo Material</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <input placeholder="Código" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="number" placeholder="Stock" value={form.stock || ''} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="number" placeholder="Stock Mín." value={form.minStock || ''} onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })} className="px-3 py-2 border rounded-lg text-sm" />
            <button onClick={handleAdd} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold">Guardar</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 font-semibold text-muted-foreground">Código</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground">Material</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground text-right">Stock</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground text-right">Mínimo</th>
              <th className="px-6 py-3 font-semibold text-muted-foreground text-center">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr><td colSpan={5} className="px-6 py-4 text-center text-muted-foreground">Cargando...</td></tr>
            ) : materials?.map((m) => {
              const status = getStockStatus(m.stock, m.minStock)
              return (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-mono text-xs">{m.code}</td>
                  <td className="px-6 py-3 font-medium text-primary">{m.name}</td>
                  <td className="px-6 py-3 text-right">{m.stock} {m.unit}</td>
                  <td className="px-6 py-3 text-right text-muted-foreground">{m.minStock}</td>
                  <td className="px-6 py-3 text-center">
                    <div className="flex justify-center">
                      <div className={`w-3 h-3 rounded-full ${statusColor(status)}`} title={status} />
                    </div>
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

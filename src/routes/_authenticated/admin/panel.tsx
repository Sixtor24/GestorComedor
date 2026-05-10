import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import {
  useCompanyEmployees,
  useDiningWorkers,
  useAddCompanyEmployee,
  useDeleteCompanyEmployee,
  useAddDiningWorker,
  useDeleteDiningWorker,
  useMaterials,
  useAddMaterial,
  useRawMaterials,
  useMenus,
  useSchedules,
} from '@/application/hooks/use-queries'
import { getStockStatus } from '@/domain/models/material'
import {
  Users,
  UserPlus,
  Edit,
  Trash2,
  Download,
  Coffee,
  UtensilsCrossed,
  Cookie,
  Moon,
  Clock,
  Settings,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Package,
} from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/panel')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: AdminPanelPage,
})

function AdminPanelPage() {
  const { data: employees } = useCompanyEmployees()
  const { data: workers } = useDiningWorkers()
  const { data: materials } = useMaterials()
  const { data: rawMaterials } = useRawMaterials()
  const { data: menus } = useMenus()
  const { data: schedules } = useSchedules()
  const addEmployee = useAddCompanyEmployee()
  const deleteEmployee = useDeleteCompanyEmployee()
  const addWorker = useAddDiningWorker()
  const deleteWorker = useDeleteDiningWorker()
  const addMaterial = useAddMaterial()

  const [showAddEmp, setShowAddEmp] = useState(false)
  const [showAddWorker, setShowAddWorker] = useState(false)
  const [materialName, setMaterialName] = useState('')
  const [materialQty, setMaterialQty] = useState('')
  const [empForm, setEmpForm] = useState({ name: '', cedula: '', position: '', startDate: '' })
  const [workerForm, setWorkerForm] = useState({ name: '', role: '', shift: '' })

  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const today = now.toLocaleDateString('es-VE', { month: 'short', day: 'numeric' }).toUpperCase()

  const totalWeight = rawMaterials?.filter(m => m.unit === 'kg').reduce((s, m) => s + m.quantity, 0) || 0
  const totalLiquid = rawMaterials?.filter(m => m.unit === 'L').reduce((s, m) => s + m.quantity, 0) || 0

  const iconMap: Record<string, typeof Coffee> = {
    breakfast: Coffee,
    lunch: UtensilsCrossed,
    snack: Cookie,
    dinner: Moon,
  }

  const handleAddEmployee = () => {
    if (!empForm.name || !empForm.cedula) return
    addEmployee.mutate({ ...empForm, active: true })
    setEmpForm({ name: '', cedula: '', position: '', startDate: '' })
    setShowAddEmp(false)
  }

  const handleAddWorker = () => {
    if (!workerForm.name || !workerForm.role) return
    addWorker.mutate(workerForm)
    setWorkerForm({ name: '', role: '', shift: '' })
    setShowAddWorker(false)
  }

  const handleAddMaterial = () => {
    if (!materialName) return
    addMaterial.mutate({ code: `MAT-${Date.now()}`, name: materialName, stock: Number(materialQty) || 0, minStock: 20, unit: 'unidades' })
    setMaterialName('')
    setMaterialQty('')
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-primary">Panel de Administrador</h1>
          <p className="text-slate-500 text-sm">Manage operations, personnel, and inventory logistics.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-primary hover:bg-slate-50">
          <Download size={16} /> Export Report
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* LEFT COLUMN */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Gestión de Personal */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <Users size={18} className="text-primary" />
              <h2 className="font-bold text-primary">Gestión de Personal</h2>
            </div>

            {/* Company Employees */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Personal de la Empresa</span>
                <button onClick={() => setShowAddEmp(!showAddEmp)} className="flex items-center gap-1 text-xs font-bold text-accent hover:underline">
                  <UserPlus size={12} /> Add New
                </button>
              </div>

              {showAddEmp && (
                <div className="mb-3 p-3 bg-slate-50 rounded-lg border grid grid-cols-4 gap-2">
                  <input placeholder="Nombre" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} className="px-3 py-2 border rounded-lg text-xs" />
                  <input placeholder="Departamento" value={empForm.position} onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })} className="px-3 py-2 border rounded-lg text-xs" />
                  <input placeholder="Cédula" value={empForm.cedula} onChange={(e) => setEmpForm({ ...empForm, cedula: e.target.value })} className="px-3 py-2 border rounded-lg text-xs" />
                  <button onClick={handleAddEmployee} className="px-3 py-2 bg-accent text-white rounded-lg text-xs font-bold">Guardar</button>
                </div>
              )}

              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-400 text-xs">
                    <th className="text-left pb-2 font-medium">Name</th>
                    <th className="text-left pb-2 font-medium">Department</th>
                    <th className="text-center pb-2 font-medium">Status</th>
                    <th className="text-right pb-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {employees?.slice(0, 4).map((emp) => (
                    <tr key={emp.id}>
                      <td className="py-3 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold">
                          {emp.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="font-medium text-primary">{emp.name}</span>
                      </td>
                      <td className="py-3 text-slate-500">{emp.position}</td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${emp.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                          {emp.active ? 'ACTIVE' : 'OFF-SITE'}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button className="text-slate-400 hover:text-primary"><Edit size={13} /></button>
                        <button onClick={() => deleteEmployee.mutate(emp.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={13} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dining Workers */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Personal del Comedor</span>
                <button onClick={() => setShowAddWorker(!showAddWorker)} className="flex items-center gap-1 text-xs font-bold text-accent hover:underline">
                  <UserPlus size={12} /> Add New
                </button>
              </div>

              {showAddWorker && (
                <div className="mb-3 p-3 bg-slate-50 rounded-lg border grid grid-cols-4 gap-2">
                  <input placeholder="Nombre" value={workerForm.name} onChange={(e) => setWorkerForm({ ...workerForm, name: e.target.value })} className="px-3 py-2 border rounded-lg text-xs" />
                  <input placeholder="Rol" value={workerForm.role} onChange={(e) => setWorkerForm({ ...workerForm, role: e.target.value })} className="px-3 py-2 border rounded-lg text-xs" />
                  <input placeholder="Turno" value={workerForm.shift} onChange={(e) => setWorkerForm({ ...workerForm, shift: e.target.value })} className="px-3 py-2 border rounded-lg text-xs" />
                  <button onClick={handleAddWorker} className="px-3 py-2 bg-accent text-white rounded-lg text-xs font-bold">Guardar</button>
                </div>
              )}

              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-400 text-xs">
                    <th className="text-left pb-2 font-medium">Name</th>
                    <th className="text-left pb-2 font-medium">Role</th>
                    <th className="text-center pb-2 font-medium">Shift</th>
                    <th className="text-right pb-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {workers?.map((w) => (
                    <tr key={w.id}>
                      <td className="py-3 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-accent text-white flex items-center justify-center text-[10px] font-bold">
                          {w.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="font-medium text-primary">{w.name}</span>
                      </td>
                      <td className="py-3 text-slate-500">{w.role}</td>
                      <td className="py-3 text-center text-slate-500">{w.shift}</td>
                      <td className="py-3 text-right space-x-2">
                        <button className="text-slate-400 hover:text-primary"><Edit size={13} /></button>
                        <button onClick={() => deleteWorker.mutate(w.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={13} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inventario de Materiales + Materia Prima */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Materials */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <Package size={16} className="text-primary" />
                <h3 className="font-bold text-primary text-sm">Inventario de Materiales</h3>
              </div>
              <div className="space-y-3 mb-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Item Name</label>
                  <input
                    value={materialName}
                    onChange={(e) => setMaterialName(e.target.value)}
                    placeholder="e.g. Biodegradable Napkins"
                    className="w-full px-3 py-2 border rounded-lg text-sm mt-1"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Quantity</label>
                    <input
                      type="number"
                      value={materialQty}
                      onChange={(e) => setMaterialQty(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 border rounded-lg text-sm mt-1"
                    />
                  </div>
                  <button onClick={handleAddMaterial} className="self-end px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold">
                    Add Item
                  </button>
                </div>
              </div>
              <div className="border-t pt-3">
                <div className="flex text-[10px] font-bold text-slate-400 uppercase mb-2">
                  <span className="flex-1">Material</span>
                  <span className="w-20 text-right">Stock</span>
                  <span className="w-16 text-center">Status</span>
                </div>
                {materials?.slice(0, 4).map((m) => {
                  const status = getStockStatus(m.stock, m.minStock)
                  return (
                    <div key={m.id} className="flex items-center py-2">
                      <span className="flex-1 text-sm text-primary">{m.name}</span>
                      <span className="w-20 text-right text-sm text-slate-500">{m.stock} {m.unit.substring(0, 3)}</span>
                      <div className="w-16 flex justify-center">
                        <div className={`w-2.5 h-2.5 rounded-full ${status === 'ok' ? 'bg-green-500' : status === 'low' ? 'bg-amber-500' : 'bg-red-500'}`} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Raw Materials */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={16} className="text-accent" />
                <h3 className="font-bold text-primary text-sm">Materia Prima</h3>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 bg-accent/5 rounded-xl border border-accent/20">
                  <div className="text-[9px] font-bold text-accent uppercase tracking-wider">Total Weight</div>
                  <div className="text-xl font-bold text-primary">{totalWeight.toFixed(1)} <span className="text-xs font-normal">kg</span></div>
                </div>
                <div className="p-3 bg-primary/5 rounded-xl border border-primary/20">
                  <div className="text-[9px] font-bold text-primary uppercase tracking-wider">Total Liquids</div>
                  <div className="text-xl font-bold text-primary">{totalLiquid.toFixed(1)} <span className="text-xs font-normal">L</span></div>
                </div>
              </div>
              <div className="border-t pt-3">
                <div className="flex text-[10px] font-bold text-slate-400 uppercase mb-2">
                  <span className="flex-1">Ingrediente</span>
                  <span className="w-20 text-right">Cantidad</span>
                  <span className="w-12 text-center">Alerta</span>
                </div>
                {rawMaterials?.slice(0, 4).map((m) => {
                  const status = getStockStatus(m.quantity, m.minStock)
                  return (
                    <div key={m.id} className="flex items-center py-2">
                      <span className="flex-1 text-sm text-primary">{m.name}</span>
                      <span className="w-20 text-right text-sm text-slate-500">{m.quantity} {m.unit}</span>
                      <div className="w-12 flex justify-center">
                        {status === 'ok' ? <CheckCircle size={14} className="text-green-500" /> :
                         status === 'low' ? <AlertTriangle size={14} className="text-amber-500" /> :
                         <XCircle size={14} className="text-red-500" />}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Horarios de Servicio */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-primary" />
                <h3 className="font-bold text-primary text-sm">Horarios de Servicio</h3>
              </div>
              <button className="flex items-center gap-1 px-3 py-1.5 bg-accent text-white rounded-lg text-xs font-bold">
                <Settings size={12} /> Configurar Horario
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {schedules?.map((s) => {
                const isActive = currentTime >= s.startTime && currentTime <= s.endTime
                return (
                  <div key={s.id} className={`p-4 rounded-xl border-2 ${isActive ? 'border-accent bg-white shadow-md' : 'border-slate-100 bg-slate-50'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isActive ? 'text-accent' : 'text-slate-500'}`}>
                        {s.type === 'breakfast' ? 'Morning Shift' : s.type === 'lunch' ? 'Lunch Shift' : s.type === 'snack' ? 'Afternoon Shift' : 'Evening Shift'}
                      </span>
                      {isActive && <span className="text-[8px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded uppercase">Now Active</span>}
                    </div>
                    <div className={`font-mono text-xs flex items-center gap-1 ${isActive ? 'text-accent font-bold' : 'text-slate-500'}`}>
                      <Clock size={11} />
                      {s.startTime} - {s.endTime}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Services: {s.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - Menus */}
        <div className="col-span-12 lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-20">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-primary text-sm">Gestión de Menús</h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Today: {today}</span>
            </div>
            <div className="space-y-3 mb-4">
              {menus?.map((menu) => {
                const Icon = iconMap[menu.type] || UtensilsCrossed
                return (
                  <div key={menu.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      menu.type === 'breakfast' ? 'bg-orange-100 text-orange-600' :
                      menu.type === 'lunch' ? 'bg-blue-100 text-blue-600' :
                      menu.type === 'snack' ? 'bg-purple-100 text-purple-600' :
                      'bg-slate-200 text-slate-600'
                    }`}>
                      <Icon size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">{menu.label}</p>
                      <p className="text-sm font-medium text-primary">{menu.dishes[0]}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <button className="w-full py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-primary hover:bg-slate-50 transition-colors">
              Edit Daily Menu Plan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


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
} from '@/application/hooks/use-queries'
import { UserPlus, Edit, Trash2, X } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/personal')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: PersonalPage,
})

function PersonalPage() {
  const { data: employees, isLoading: loadingEmp } = useCompanyEmployees()
  const { data: workers, isLoading: loadingWorkers } = useDiningWorkers()
  const addEmployee = useAddCompanyEmployee()
  const deleteEmployee = useDeleteCompanyEmployee()
  const addWorker = useAddDiningWorker()
  const deleteWorker = useDeleteDiningWorker()

  const [showAddEmployee, setShowAddEmployee] = useState(false)
  const [showAddWorker, setShowAddWorker] = useState(false)
  const [empForm, setEmpForm] = useState({ name: '', cedula: '', position: '', startDate: '' })
  const [workerForm, setWorkerForm] = useState({ name: '', role: '', shift: '' })

  const handleAddEmployee = () => {
    if (!empForm.name || !empForm.cedula) return
    addEmployee.mutate({ ...empForm, active: true })
    setEmpForm({ name: '', cedula: '', position: '', startDate: '' })
    setShowAddEmployee(false)
  }

  const handleAddWorker = () => {
    if (!workerForm.name || !workerForm.role) return
    addWorker.mutate(workerForm)
    setWorkerForm({ name: '', role: '', shift: '' })
    setShowAddWorker(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary">Gestión de Personal</h1>
        <p className="text-slate-500 text-sm">Administre el personal de la empresa y del comedor.</p>
      </div>

      {/* Company Employees */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-primary flex items-center gap-2">
            Personal de la Empresa
          </h2>
          <button
            onClick={() => setShowAddEmployee(true)}
            className="flex items-center gap-1 text-xs font-bold text-accent hover:underline"
          >
            <UserPlus size={14} /> Agregar Empleado
          </button>
        </div>

        {showAddEmployee && (
          <div className="mb-4 p-4 bg-slate-50 rounded-lg border">
            <div className="flex justify-between items-center mb-3">
              <span className="font-semibold text-sm">Nuevo Empleado</span>
              <button onClick={() => setShowAddEmployee(false)}><X size={16} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Nombre" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Cédula" value={empForm.cedula} onChange={(e) => setEmpForm({ ...empForm, cedula: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Cargo" value={empForm.position} onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input type="date" value={empForm.startDate} onChange={(e) => setEmpForm({ ...empForm, startDate: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button onClick={handleAddEmployee} className="mt-3 px-4 py-2 bg-accent text-white rounded-lg text-sm font-semibold">
              Guardar
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-muted-foreground">
              <tr>
                <th className="pb-2 font-semibold">Nombre</th>
                <th className="pb-2 font-semibold">Cédula</th>
                <th className="pb-2 font-semibold">Cargo</th>
                <th className="pb-2 font-semibold text-right">Estado</th>
                <th className="pb-2 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loadingEmp ? (
                <tr><td colSpan={5} className="py-4 text-center text-muted-foreground">Cargando...</td></tr>
              ) : employees?.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50">
                  <td className="py-3 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold">
                      {emp.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    {emp.name}
                  </td>
                  <td className="py-3 text-slate-500">{emp.cedula}</td>
                  <td className="py-3 text-slate-500">{emp.position}</td>
                  <td className="py-3 text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${emp.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {emp.active ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    <button className="text-muted-foreground hover:text-primary"><Edit size={14} /></button>
                    <button onClick={() => deleteEmployee.mutate(emp.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dining Workers */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-primary">Personal del Comedor</h2>
          <button
            onClick={() => setShowAddWorker(true)}
            className="flex items-center gap-1 text-xs font-bold text-accent hover:underline"
          >
            <UserPlus size={14} /> Agregar Trabajador
          </button>
        </div>

        {showAddWorker && (
          <div className="mb-4 p-4 bg-slate-50 rounded-lg border">
            <div className="flex justify-between items-center mb-3">
              <span className="font-semibold text-sm">Nuevo Trabajador</span>
              <button onClick={() => setShowAddWorker(false)}><X size={16} /></button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input placeholder="Nombre" value={workerForm.name} onChange={(e) => setWorkerForm({ ...workerForm, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Rol (Cocinero, etc.)" value={workerForm.role} onChange={(e) => setWorkerForm({ ...workerForm, role: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Turno" value={workerForm.shift} onChange={(e) => setWorkerForm({ ...workerForm, shift: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button onClick={handleAddWorker} className="mt-3 px-4 py-2 bg-accent text-white rounded-lg text-sm font-semibold">
              Guardar
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-muted-foreground">
              <tr>
                <th className="pb-2 font-semibold">Nombre</th>
                <th className="pb-2 font-semibold">Rol</th>
                <th className="pb-2 font-semibold text-right">Turno</th>
                <th className="pb-2 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loadingWorkers ? (
                <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">Cargando...</td></tr>
              ) : workers?.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50">
                  <td className="py-3 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-accent text-white flex items-center justify-center text-[10px] font-bold">
                      {w.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    {w.name}
                  </td>
                  <td className="py-3 text-slate-500">{w.role}</td>
                  <td className="py-3 text-right text-slate-500">{w.shift}</td>
                  <td className="py-3 text-right space-x-2">
                    <button className="text-muted-foreground hover:text-primary"><Edit size={14} /></button>
                    <button onClick={() => deleteWorker.mutate(w.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

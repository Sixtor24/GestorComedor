import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { requireUseCase } from '@/lib/role-access'
import {
  usePersonalEmpresa,
  usePersonalComedor,
  useAddPersonal,
  useUpdatePersonal,
  useDeletePersonal,
} from '@/application/hooks/use-queries'
import { Personal } from '@/domain/models/personal'
import { formatDocumento, parseDocumento } from '@/lib/er-helpers'
import { UserPlus, Edit, Trash2, X, Check } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/personal')({
  beforeLoad: () => requireUseCase('personal'),
  component: PersonalPage,
})

function PersonalPage() {
  const { data: employees, isLoading: loadingEmp } = usePersonalEmpresa()
  const { data: workers, isLoading: loadingWorkers } = usePersonalComedor()
  const addPersonal = useAddPersonal()
  const updatePersonal = useUpdatePersonal()
  const deletePersonal = useDeletePersonal()

  const [showAddEmployee, setShowAddEmployee] = useState(false)
  const [showAddWorker, setShowAddWorker] = useState(false)
  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(null)
  const [editingWorkerId, setEditingWorkerId] = useState<number | null>(null)
  const [empForm, setEmpForm] = useState({ name: '', cedula: '', position: '', startDate: '' })
  const [workerForm, setWorkerForm] = useState({ name: '', role: '' })

  const startEditEmployee = (emp: Personal) => {
    setEditingEmployeeId(emp.idPersonal)
    setEmpForm({
      name: emp.nombresApellidos,
      cedula: formatDocumento(emp.tipoDocumento, emp.numeroDocumento),
      position: emp.cargo,
      startDate: emp.fechaIngreso,
    })
    setShowAddEmployee(false)
  }

  const startEditWorker = (worker: Personal) => {
    setEditingWorkerId(worker.idPersonal)
    setWorkerForm({ name: worker.nombresApellidos, role: worker.cargo })
    setShowAddWorker(false)
  }

  const buildPersonal = (
    form: { name: string; cedula: string; position: string; startDate?: string },
    tipoPersonal: 'empresa' | 'comedor'
  ): Omit<Personal, 'idPersonal'> => {
    const doc = parseDocumento(form.cedula)
    return {
      nombresApellidos: form.name,
      tipoDocumento: doc.tipoDocumento,
      numeroDocumento: doc.numeroDocumento,
      tipoPersonal,
      cargo: form.position,
      estado: 'activo',
      fechaIngreso: form.startDate || new Date().toISOString().split('T')[0],
    }
  }

  const handleAddEmployee = () => {
    if (!empForm.name || !empForm.cedula) return
    addPersonal.mutate(buildPersonal(empForm, 'empresa'))
    setEmpForm({ name: '', cedula: '', position: '', startDate: '' })
    setShowAddEmployee(false)
  }

  const handleSaveEmployee = () => {
    if (!editingEmployeeId || !empForm.name || !empForm.cedula) return
    const doc = parseDocumento(empForm.cedula)
    updatePersonal.mutate({
      idPersonal: editingEmployeeId,
      data: {
        nombresApellidos: empForm.name,
        tipoDocumento: doc.tipoDocumento,
        numeroDocumento: doc.numeroDocumento,
        cargo: empForm.position,
        fechaIngreso: empForm.startDate,
      },
    })
    setEditingEmployeeId(null)
    setEmpForm({ name: '', cedula: '', position: '', startDate: '' })
  }

  const handleAddWorker = () => {
    if (!workerForm.name || !workerForm.role) return
    addPersonal.mutate(
      buildPersonal({ ...workerForm, cedula: 'V-00000000', position: workerForm.role, startDate: '' }, 'comedor')
    )
    setWorkerForm({ name: '', role: '' })
    setShowAddWorker(false)
  }

  const handleSaveWorker = () => {
    if (!editingWorkerId || !workerForm.name || !workerForm.role) return
    updatePersonal.mutate({
      idPersonal: editingWorkerId,
      data: { nombresApellidos: workerForm.name, cargo: workerForm.role },
    })
    setEditingWorkerId(null)
    setWorkerForm({ name: '', role: '' })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-primary">Gestión de Personal</h1>
        <p className="text-slate-500 text-sm">Tabla ER personal (empresa y comedor).</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-primary">Personal de la Empresa</h2>
          <button onClick={() => { setShowAddEmployee(true); setEditingEmployeeId(null) }} className="flex items-center gap-1 text-xs font-bold text-accent hover:underline">
            <UserPlus size={14} /> Agregar
          </button>
        </div>

        {(showAddEmployee || editingEmployeeId) && (
          <div className="mb-4 p-4 bg-slate-50 rounded-lg border grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
            <input placeholder="Nombre" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Cédula V-12345678" value={empForm.cedula} onChange={(e) => setEmpForm({ ...empForm, cedula: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Cargo" value={empForm.position} onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="date" value={empForm.startDate} onChange={(e) => setEmpForm({ ...empForm, startDate: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <div className="col-span-full flex gap-2">
              <button onClick={editingEmployeeId ? handleSaveEmployee : handleAddEmployee} className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold flex items-center gap-1"><Check size={12} /> Guardar</button>
              <button onClick={() => { setShowAddEmployee(false); setEditingEmployeeId(null) }} className="px-3 py-1.5 border rounded-lg text-xs"><X size={12} /></button>
            </div>
          </div>
        )}

        <div className="divide-y">
          {loadingEmp ? <p className="text-slate-400 py-4">Cargando...</p> : employees?.map((emp) => (
            <div key={emp.idPersonal} className="py-3 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div>
                <p className="font-medium text-primary">{emp.nombresApellidos}</p>
                <p className="text-xs text-slate-500">{formatDocumento(emp.tipoDocumento, emp.numeroDocumento)} · {emp.cargo}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEditEmployee(emp)} className="text-slate-400 hover:text-primary"><Edit size={14} /></button>
                <button onClick={() => deletePersonal.mutate(emp.idPersonal)} className="text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-primary">Personal del Comedor</h2>
          <button onClick={() => { setShowAddWorker(true); setEditingWorkerId(null) }} className="flex items-center gap-1 text-xs font-bold text-accent hover:underline">
            <UserPlus size={14} /> Agregar
          </button>
        </div>

        {(showAddWorker || editingWorkerId) && (
          <div className="mb-4 p-4 bg-slate-50 rounded-lg border grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input placeholder="Nombre" value={workerForm.name} onChange={(e) => setWorkerForm({ ...workerForm, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Cargo / rol" value={workerForm.role} onChange={(e) => setWorkerForm({ ...workerForm, role: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <div className="col-span-full flex gap-2">
              <button onClick={editingWorkerId ? handleSaveWorker : handleAddWorker} className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold flex items-center gap-1"><Check size={12} /> Guardar</button>
              <button onClick={() => { setShowAddWorker(false); setEditingWorkerId(null) }} className="px-3 py-1.5 border rounded-lg text-xs"><X size={12} /></button>
            </div>
          </div>
        )}

        <div className="divide-y">
          {loadingWorkers ? <p className="text-slate-400 py-4">Cargando...</p> : workers?.map((worker) => (
            <div key={worker.idPersonal} className="py-3 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div>
                <p className="font-medium text-primary">{worker.nombresApellidos}</p>
                <p className="text-xs text-slate-500">{worker.cargo}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEditWorker(worker)} className="text-slate-400 hover:text-primary"><Edit size={14} /></button>
                <button onClick={() => deletePersonal.mutate(worker.idPersonal)} className="text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

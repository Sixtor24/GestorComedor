import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useSchedules, useAddSchedule } from '@/application/hooks/use-queries'
import { Clock, Plus, X } from 'lucide-react'
import { MealType } from '@/domain/models/menu'

export const Route = createFileRoute('/_authenticated/admin/schedules')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: SchedulesPage,
})

function SchedulesPage() {
  const { data: schedules, isLoading } = useSchedules()
  const addSchedule = useAddSchedule()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ type: 'lunch' as MealType, label: '', startTime: '', endTime: '' })

  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  const handleAdd = () => {
    if (!form.label || !form.startTime || !form.endTime) return
    addSchedule.mutate(form)
    setForm({ type: 'lunch', label: '', startTime: '', endTime: '' })
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-primary">Horarios de Servicio</h1>
          <p className="text-slate-500 text-sm">Configure los turnos de atención del comedor.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl text-sm font-bold"
        >
          <Plus size={16} /> Nuevo Horario
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-sm">Nuevo Horario</h3>
            <button onClick={() => setShowForm(false)}><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input placeholder="Etiqueta" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as MealType })} className="px-3 py-2 border rounded-lg text-sm">
              <option value="breakfast">Desayuno</option>
              <option value="lunch">Almuerzo</option>
              <option value="snack">Merienda</option>
              <option value="dinner">Cena</option>
            </select>
            <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          </div>
          <button onClick={handleAdd} className="mt-3 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold">Guardar</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {isLoading ? (
          <p className="text-muted-foreground col-span-4">Cargando...</p>
        ) : schedules?.map((s) => {
          const isActive = currentTime >= s.startTime && currentTime <= s.endTime
          return (
            <div key={s.id} className={`p-4 rounded-xl border ${isActive ? 'bg-white shadow-sm ring-2 ring-accent/20 border-accent/30' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex justify-between items-start">
                <div className={`text-xs font-bold uppercase mb-2 ${isActive ? 'text-accent' : 'text-primary'}`}>
                  {s.label}
                </div>
                {isActive && (
                  <span className="bg-green-100 text-green-700 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase">
                    Activo
                  </span>
                )}
              </div>
              <div className={`flex items-center gap-2 font-mono text-sm ${isActive ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                <Clock size={14} className={isActive ? 'text-accent' : ''} />
                {s.startTime} - {s.endTime}
              </div>
              <div className="mt-2 text-[10px] text-muted-foreground">Servicio: {s.label}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { requireUseCase } from '@/lib/role-access'
import { toast } from 'sonner'
import { useHorarios, useAddHorario, useUpdateHorario, useMenus } from '@/application/hooks/use-queries'
import { platosFromDescripcion } from '@/lib/er-helpers'
import { TIPO_COMIDA_LABELS, TipoComida } from '@/domain/models/tipo-comida'
import { Clock, Plus, X, CalendarDays } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/schedules')({
  beforeLoad: () => requireUseCase('schedules'),
  component: SchedulesPage,
})

function SchedulesPage() {
  const { data: horarios, isLoading } = useHorarios()
  const { data: menus } = useMenus()
  const addHorario = useAddHorario()
  const updateHorario = useUpdateHorario()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({
    tipoComida: 'almuerzo' as TipoComida,
    diasSemana: 'Lun-Vie',
    horaInicio: '',
    horaFin: '',
  })

  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  const handleAdd = () => {
    if (!form.horaInicio || !form.horaFin) return
    addHorario.mutate({
      nombreHorario: TIPO_COMIDA_LABELS[form.tipoComida],
      tipoComida: form.tipoComida,
      diasSemana: form.diasSemana,
      horaInicio: form.horaInicio,
      horaFin: form.horaFin,
      estado: 'activo',
    }, { onSuccess: () => toast.success('Horario creado') })
    setForm({ tipoComida: 'almuerzo', diasSemana: 'Lun-Vie', horaInicio: '', horaFin: '' })
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Horarios de Servicio</h1>
          <p className="text-slate-500 text-sm mt-1">Turnos de atención y ventanas horarias del comedor.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-accent text-white rounded-xl text-sm font-bold self-start sm:self-auto"
        >
          <Plus size={16} /> Nuevo horario
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-sm text-primary">Crear horario</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <select
              value={form.tipoComida}
              onChange={(e) => setForm({ ...form, tipoComida: e.target.value as TipoComida })}
              className="px-3 py-2 border rounded-lg text-sm"
            >
              {Object.entries(TIPO_COMIDA_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <input
              placeholder="Días (ej. Lun-Vie)"
              value={form.diasSemana}
              onChange={(e) => setForm({ ...form, diasSemana: e.target.value })}
              className="px-3 py-2 border rounded-lg text-sm"
            />
            <input
              type="time"
              value={form.horaInicio}
              onChange={(e) => setForm({ ...form, horaInicio: e.target.value })}
              className="px-3 py-2 border rounded-lg text-sm"
            />
            <input
              type="time"
              value={form.horaFin}
              onChange={(e) => setForm({ ...form, horaFin: e.target.value })}
              className="px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <button onClick={handleAdd} className="mt-4 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold">
            Guardar horario
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {isLoading ? (
          <p className="text-muted-foreground col-span-full">Cargando horarios...</p>
        ) : (
          horarios?.map((horario) => {
            const isActive =
              horario.estado === 'activo' &&
              currentTime >= horario.horaInicio &&
              currentTime <= horario.horaFin
            const linkedMenu = menus?.find((menu) => menu.tipoComida === horario.tipoComida)
            const primerPlato = linkedMenu
              ? platosFromDescripcion(linkedMenu.descripcion)[0]
              : undefined

            return (
              <div
                key={horario.idHorario}
                className={`p-5 rounded-2xl border transition-shadow ${
                  isActive
                    ? 'bg-white shadow-md ring-2 ring-accent/25 border-accent/30'
                    : 'bg-white border-slate-100'
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-3">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {TIPO_COMIDA_LABELS[horario.tipoComida]}
                    </p>
                    <h3 className={`text-base font-bold ${isActive ? 'text-accent' : 'text-primary'}`}>
                      {horario.diasSemana}
                    </h3>
                  </div>
                  {isActive && (
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                      En curso
                    </span>
                  )}
                </div>

                <div
                  className={`flex items-center gap-2 font-mono text-sm mb-3 ${
                    isActive ? 'text-primary font-semibold' : 'text-slate-600'
                  }`}
                >
                  <Clock size={14} className={isActive ? 'text-accent' : 'text-slate-400'} />
                  {horario.horaInicio} – {horario.horaFin}
                </div>

                <div className="space-y-1.5 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays size={12} className="text-slate-400" />
                    Estado: {horario.estado}
                  </p>
                  {primerPlato && (
                    <p>
                      Menú del día: <span className="font-medium text-slate-700">{primerPlato}</span>
                    </p>
                  )}
                </div>

                <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setEditingId(editingId === horario.idHorario ? null : horario.idHorario)}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    {editingId === horario.idHorario ? 'Cerrar' : 'Editar'}
                  </button>
                  <button
                    onClick={() =>
                      updateHorario.mutate(
                        { idHorario: horario.idHorario, data: { estado: horario.estado === 'activo' ? 'inactivo' : 'activo' } },
                        { onSuccess: () => toast.success('Estado actualizado') }
                      )
                    }
                    className="text-xs font-semibold text-slate-500 hover:text-accent"
                  >
                    {horario.estado === 'activo' ? 'Desactivar' : 'Activar'}
                  </button>
                </div>

                {editingId === horario.idHorario && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <input
                      type="time"
                      defaultValue={horario.horaInicio}
                      onBlur={(e) =>
                        updateHorario.mutate({ idHorario: horario.idHorario, data: { horaInicio: e.target.value } })
                      }
                      className="px-2 py-1.5 border rounded-lg text-xs"
                    />
                    <input
                      type="time"
                      defaultValue={horario.horaFin}
                      onBlur={(e) =>
                        updateHorario.mutate({ idHorario: horario.idHorario, data: { horaFin: e.target.value } })
                      }
                      className="px-2 py-1.5 border rounded-lg text-xs"
                    />
                    <input
                      defaultValue={horario.diasSemana}
                      onBlur={(e) =>
                        updateHorario.mutate({ idHorario: horario.idHorario, data: { diasSemana: e.target.value } })
                      }
                      className="col-span-2 px-2 py-1.5 border rounded-lg text-xs"
                      placeholder="Días"
                    />
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

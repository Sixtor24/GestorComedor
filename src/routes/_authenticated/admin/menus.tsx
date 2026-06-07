import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { canAccess, requireUseCase } from '@/lib/role-access'
import { useUIStore } from '@/store/ui-store'
import { useMenus, useUpdateMenu } from '@/application/hooks/use-queries'
import { platosFromDescripcion, descripcionFromPlatos } from '@/lib/er-helpers'
import { TIPO_COMIDA_LABELS } from '@/domain/models/tipo-comida'
import { TIPO_COMIDA_COLOR, TIPO_COMIDA_ICON } from '@/lib/tipo-comida-ui'
import { Edit, X, Save } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/menus')({
  beforeLoad: () => requireUseCase('menusConsult'),
  component: MenusPage,
})

function MenusPage() {
  const { user } = useAuthStore()
  const { showNotification } = useUIStore()
  const canEdit = user ? canAccess('menusManage', user.rol) : false
  const { data: menus, isLoading } = useMenus()
  const updateMenu = useUpdateMenu()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editDishes, setEditDishes] = useState('')

  const handleEdit = (idMenu: number, descripcion: string) => {
    setEditingId(idMenu)
    setEditDishes(platosFromDescripcion(descripcion).join('\n'))
  }

  const handleSave = (idMenu: number) => {
    if (!user) return
    const descripcion = descripcionFromPlatos(editDishes.split('\n'))
    updateMenu.mutate(
      { idMenu, data: { descripcion }, idUsuario: user.idUsuario },
      {
        onSuccess: (result) => {
          if (result.movementsCreated > 0) {
            showNotification(
              `Menú actualizado. Se descontaron ${result.movementsCreated} ingrediente(s): ${result.affectedIngredients.join(', ')}.`
            )
          } else {
            showNotification('Menú actualizado correctamente.')
          }
        },
      }
    )
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-primary">
          {canEdit ? 'Gestión de Menús' : 'Consulta de Menús del Día'}
        </h1>
        <p className="text-slate-500 text-sm">
          {canEdit
            ? 'Cree o edite menús. Al guardar se descuenta materia prima según la receta (S2).'
            : 'Consulte la oferta gastronómica programada para hoy (C1).'}
        </p>
      </div>

      {isLoading ? (
        <p className="text-slate-400">Cargando menús...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {menus?.map((menu) => {
            const Icon = TIPO_COMIDA_ICON[menu.tipoComida]
            const color = TIPO_COMIDA_COLOR[menu.tipoComida]
            const platos = platosFromDescripcion(menu.descripcion)
            const isEditing = editingId === menu.idMenu

            return (
              <div key={menu.idMenu} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary">{menu.nombre}</h3>
                      <p className="text-xs text-muted-foreground">
                        {TIPO_COMIDA_LABELS[menu.tipoComida]} · {menu.fechaCreacion}
                      </p>
                    </div>
                  </div>
                  {canEdit &&
                    (!isEditing ? (
                      <button
                        onClick={() => handleEdit(menu.idMenu, menu.descripcion)}
                        className="text-accent hover:text-accent/80"
                      >
                        <Edit size={16} />
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={() => handleSave(menu.idMenu)} className="text-stock-ok">
                          <Save size={16} />
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-muted-foreground">
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                </div>

                {isEditing ? (
                  <textarea
                    value={editDishes}
                    onChange={(e) => setEditDishes(e.target.value)}
                    className="w-full p-3 border rounded-lg text-sm min-h-[100px]"
                    placeholder="Un plato por línea"
                  />
                ) : (
                  <ul className="space-y-1">
                    {platos.map((dish, i) => (
                      <li key={i} className="text-sm text-slate-500 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                        {dish}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

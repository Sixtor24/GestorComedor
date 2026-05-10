import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { useMenus, useUpdateMenu } from '@/application/hooks/use-queries'
import { Coffee, UtensilsCrossed, Cookie, Moon, Edit, X, Save } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/menus')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user
    if (user?.role !== 'admin') throw redirect({ to: '/dashboard' })
  },
  component: MenusPage,
})

function MenusPage() {
  const { data: menus, isLoading } = useMenus()
  const updateMenu = useUpdateMenu()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDishes, setEditDishes] = useState('')

  const iconMap = {
    breakfast: Coffee,
    lunch: UtensilsCrossed,
    snack: Cookie,
    dinner: Moon,
  }

  const colorMap = {
    breakfast: 'bg-orange-100 text-orange-600',
    lunch: 'bg-blue-100 text-blue-600',
    snack: 'bg-purple-100 text-purple-600',
    dinner: 'bg-slate-200 text-slate-600',
  }

  const handleEdit = (id: string, dishes: string[]) => {
    setEditingId(id)
    setEditDishes(dishes.join('\n'))
  }

  const handleSave = (id: string) => {
    const dishes = editDishes.split('\n').filter(d => d.trim())
    updateMenu.mutate({ id, data: { dishes } })
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary">Gestión de Menús</h1>
        <p className="text-slate-500 text-sm">Configure los menús del día por tipo de servicio.</p>
      </div>

      {isLoading ? (
        <p className="text-slate-400">Cargando menús...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {menus?.map((menu) => {
            const Icon = iconMap[menu.type]
            const color = colorMap[menu.type]
            const isEditing = editingId === menu.id

            return (
              <div key={menu.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary">{menu.label}</h3>
                      <p className="text-xs text-muted-foreground">{menu.date}</p>
                    </div>
                  </div>
                  {!isEditing ? (
                    <button
                      onClick={() => handleEdit(menu.id, menu.dishes)}
                      className="text-accent hover:text-accent/80"
                    >
                      <Edit size={16} />
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => handleSave(menu.id)} className="text-stock-ok"><Save size={16} /></button>
                      <button onClick={() => setEditingId(null)} className="text-muted-foreground"><X size={16} /></button>
                    </div>
                  )}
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
                    {menu.dishes.map((dish, i) => (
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

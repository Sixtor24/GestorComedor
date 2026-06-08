import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/auth-store'
import { canAccess, requireUseCase } from '@/lib/role-access'
import { useUIStore } from '@/store/ui-store'
import {
  useMenus,
  useUpdateMenu,
  useAddMenu,
  useMateriaPrimaInventario,
  useDetalleMenuByMenu,
  useUpsertDetalleMenu,
} from '@/application/hooks/use-queries'
import { platosFromDescripcion, descripcionFromPlatos } from '@/lib/er-helpers'
import { TIPO_COMIDA_LABELS, TipoComida } from '@/domain/models/tipo-comida'
import { TIPO_COMIDA_COLOR, TIPO_COMIDA_ICON } from '@/lib/tipo-comida-ui'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Edit, X, Save, Plus, UtensilsCrossed, BookOpen } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/admin/menus')({
  beforeLoad: () => requireUseCase('menusConsult'),
  component: MenusPage,
})

function MenuDetalleEditor({ idMenu, canEdit }: { idMenu: number; canEdit: boolean }) {
  const { data: detalle } = useDetalleMenuByMenu(idMenu)
  const { data: inventario } = useMateriaPrimaInventario('alimento')
  const upsert = useUpsertDetalleMenu()
  const [lines, setLines] = useState<Array<{ idMateriaPrima: number; cantidadPorcion: number; unidadMedida: string }>>([])

  const displayLines = lines.length > 0 ? lines : (detalle?.map((d) => ({
    idMateriaPrima: d.idMateriaPrima,
    cantidadPorcion: d.cantidadPorcion,
    unidadMedida: d.unidadMedida,
  })) ?? [])

  if (!canEdit) {
    return (
      <ul className="mt-3 space-y-1 text-xs text-slate-500">
        {detalle?.map((d) => {
          const nombre = inventario?.find((i) => i.idMateriaPrima === d.idMateriaPrima)?.nombre
          return (
            <li key={d.idDetalleMenu}>
              {nombre}: {d.cantidadPorcion} {d.unidadMedida}
            </li>
          )
        })}
        {!detalle?.length && <li>Sin receta registrada</li>}
      </ul>
    )
  }

  return (
    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
        <BookOpen size={12} /> Receta (detalle_menu)
      </p>
      {displayLines.map((line, idx) => (
        <div key={idx} className="grid grid-cols-3 gap-2">
          <select
            value={line.idMateriaPrima}
            onChange={(e) => {
              const next = [...displayLines]
              next[idx] = { ...next[idx], idMateriaPrima: Number(e.target.value) }
              setLines(next)
            }}
            className="px-2 py-1.5 border rounded-lg text-xs col-span-2"
          >
            {inventario?.map((item) => (
              <option key={item.idMateriaPrima} value={item.idMateriaPrima}>{item.nombre}</option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            value={line.cantidadPorcion}
            onChange={(e) => {
              const next = [...displayLines]
              next[idx] = { ...next[idx], cantidadPorcion: Number(e.target.value) }
              setLines(next)
            }}
            className="px-2 py-1.5 border rounded-lg text-xs"
          />
        </div>
      ))}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setLines([
              ...displayLines,
              { idMateriaPrima: inventario?.[0]?.idMateriaPrima ?? 1, cantidadPorcion: 0.1, unidadMedida: 'kg' },
            ])
          }
        >
          + Ingrediente
        </Button>
        <Button
          size="sm"
          onClick={() =>
            upsert.mutate(
              {
                idMenu,
                items: displayLines.map((l) => ({
                  idMenu,
                  idMateriaPrima: l.idMateriaPrima,
                  cantidadPorcion: l.cantidadPorcion,
                  unidadMedida: l.unidadMedida,
                })),
              },
              { onSuccess: () => toast.success('Receta guardada') }
            )
          }
        >
          Guardar receta
        </Button>
      </div>
    </div>
  )
}

function MenusPage() {
  const { user } = useAuthStore()
  const { showNotification } = useUIStore()
  const canEdit = user ? canAccess('menusManage', user.rol) : false
  const { data: menus, isLoading } = useMenus()
  const updateMenu = useUpdateMenu()
  const addMenu = useAddMenu()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editDishes, setEditDishes] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [newMenu, setNewMenu] = useState({
    nombre: '',
    tipoComida: 'almuerzo' as TipoComida,
    descripcion: '',
  })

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
            toast.success('Menú actualizado')
          }
        },
      }
    )
    setEditingId(null)
  }

  const handleCreate = () => {
    if (!user || !newMenu.nombre) return
    addMenu.mutate(
      {
        idUsuario: user.idUsuario,
        nombre: newMenu.nombre,
        tipoComida: newMenu.tipoComida,
        descripcion: newMenu.descripcion || newMenu.nombre,
        estado: 'activo',
        fechaCreacion: new Date().toISOString().split('T')[0],
      },
      {
        onSuccess: () => {
          toast.success('Menú creado')
          setShowCreate(false)
          setNewMenu({ nombre: '', tipoComida: 'almuerzo', descripcion: '' })
        },
      }
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UtensilsCrossed}
        title={canEdit ? 'Gestión de Menús' : 'Consulta de Menús del Día'}
        description={
          canEdit
            ? 'Cree o edite menús y recetas. Al guardar platos se descuenta materia prima (S2).'
            : 'Consulte la oferta gastronómica programada (C1).'
        }
        action={
          canEdit ? (
            <Button variant="accent" onClick={() => setShowCreate(!showCreate)}>
              <Plus size={16} /> Nuevo menú
            </Button>
          ) : undefined
        }
      />

      {showCreate && canEdit && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Nombre</Label>
              <Input value={newMenu.nombre} onChange={(e) => setNewMenu({ ...newMenu, nombre: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Tipo de comida</Label>
              <select
                value={newMenu.tipoComida}
                onChange={(e) => setNewMenu({ ...newMenu, tipoComida: e.target.value as TipoComida })}
                className="flex h-11 w-full rounded-xl border border-border bg-muted px-3 text-sm"
              >
                {Object.entries(TIPO_COMIDA_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
          </div>
          <textarea
            value={newMenu.descripcion}
            onChange={(e) => setNewMenu({ ...newMenu, descripcion: e.target.value })}
            placeholder="Platos (uno por línea)"
            className="w-full p-3 border rounded-xl text-sm min-h-[80px]"
          />
          <Button onClick={handleCreate} disabled={addMenu.isPending}>Crear menú</Button>
        </div>
      )}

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
                      <button onClick={() => handleEdit(menu.idMenu, menu.descripcion)} className="text-accent hover:text-accent/80" aria-label="Editar menú">
                        <Edit size={16} />
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={() => handleSave(menu.idMenu)} className="text-stock-ok" aria-label="Guardar"><Save size={16} /></button>
                        <button onClick={() => setEditingId(null)} className="text-muted-foreground" aria-label="Cancelar"><X size={16} /></button>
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

                <MenuDetalleEditor idMenu={menu.idMenu} canEdit={canEdit} />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

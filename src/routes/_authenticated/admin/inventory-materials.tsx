import { createFileRoute } from '@tanstack/react-router'
import { requireUseCase } from '@/lib/role-access'
import { InventoryPage } from './inventory-food'

export const Route = createFileRoute('/_authenticated/admin/inventory-materials')({
  beforeLoad: () => requireUseCase('inventory'),
  component: () => (
    <InventoryPage
      tipoItem="material"
      title="Inventario de Materiales"
      subtitle="Utensilios, equipos y materiales de apoyo para la operación del comedor."
      addLabel="Agregar material"
    />
  ),
})

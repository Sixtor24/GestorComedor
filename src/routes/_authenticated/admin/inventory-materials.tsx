import { createFileRoute, redirect } from '@tanstack/react-router'
import { requireUseCase } from '@/lib/role-access'

export const Route = createFileRoute('/_authenticated/admin/inventory-materials')({
  beforeLoad: () => {
    requireUseCase('inventory')
    throw redirect({ to: '/admin/inventory-food' })
  },
})

import { Material } from '@/domain/models/material'

export const materials: Material[] = [
  {
    id: '1',
    code: 'MAT-001',
    name: 'Servilletas',
    stock: 1200,
    minStock: 200,
    unit: 'unidades',
  },
  {
    id: '2',
    code: 'MAT-002',
    name: 'Detergente Industrial',
    stock: 15,
    minStock: 20,
    unit: 'unidades',
  },
  {
    id: '3',
    code: 'MAT-003',
    name: 'Bolsas Biodegradables',
    stock: 2,
    minStock: 50,
    unit: 'unidades',
  },
  {
    id: '4',
    code: 'MAT-004',
    name: 'Guantes Desechables',
    stock: 500,
    minStock: 100,
    unit: 'unidades',
  },
  {
    id: '5',
    code: 'MAT-005',
    name: 'Papel Aluminio',
    stock: 30,
    minStock: 10,
    unit: 'rollos',
  },
]

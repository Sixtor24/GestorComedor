import { Movement } from '@/domain/models/movement'

const today = new Date().toISOString().split('T')[0]

export const movements: Movement[] = [
  {
    id: '1',
    rawMaterialId: '1',
    usuarioId: '1',
    type: 'entrada',
    quantity: 50,
    previousStock: 100,
    newStock: 150,
    date: today,
    reason: 'Reposición semanal de arroz',
  },
  {
    id: '2',
    rawMaterialId: '3',
    usuarioId: '1',
    type: 'salida',
    quantity: 10,
    previousStock: 15,
    newStock: 5,
    date: today,
    reason: 'Consumo por menú de almuerzo',
  },
]

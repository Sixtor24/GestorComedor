import { MenuItem } from '@/domain/models/menu'

export const menus: MenuItem[] = [
  {
    id: '1',
    type: 'breakfast',
    label: 'Desayuno',
    date: new Date().toISOString().split('T')[0],
    dishes: ['Arepa con queso', 'Jugo de naranja natural', 'Fruta de estación'],
  },
  {
    id: '2',
    type: 'lunch',
    label: 'Almuerzo',
    date: new Date().toISOString().split('T')[0],
    dishes: ['Pollo al horno con hierbas', 'Arroz primavera', 'Ensalada mixta', 'Jugo de frutas'],
  },
  {
    id: '3',
    type: 'snack',
    label: 'Merienda',
    date: new Date().toISOString().split('T')[0],
    dishes: ['Yogurt parfait', 'Galletas integrales', 'Té o café'],
  },
  {
    id: '4',
    type: 'dinner',
    label: 'Cena',
    date: new Date().toISOString().split('T')[0],
    dishes: ['Sopa de vegetales', 'Ensalada César', 'Pan artesanal'],
  },
]

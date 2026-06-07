import { Menu } from '@/domain/models/menu'

const today = new Date().toISOString().split('T')[0]

export const menus: Menu[] = [
  {
    idMenu: 1,
    idUsuario: 2,
    nombre: 'Desayuno corporativo',
    descripcion: 'Arepa con queso\nJugo de naranja natural\nFruta de estación',
    tipoComida: 'desayuno',
    estado: 'activo',
    fechaCreacion: today,
  },
  {
    idMenu: 2,
    idUsuario: 2,
    nombre: 'Almuerzo ejecutivo',
    descripcion: 'Pollo al horno con hierbas\nArroz primavera\nEnsalada mixta\nJugo de frutas',
    tipoComida: 'almuerzo',
    estado: 'activo',
    fechaCreacion: today,
  },
  {
    idMenu: 3,
    idUsuario: 2,
    nombre: 'Merienda saludable',
    descripcion: 'Yogurt parfait\nGalletas integrales\nTé o café',
    tipoComida: 'merienda',
    estado: 'activo',
    fechaCreacion: today,
  },
  {
    idMenu: 4,
    idUsuario: 2,
    nombre: 'Cena ligera',
    descripcion: 'Sopa de vegetales\nEnsalada César\nPan artesanal',
    tipoComida: 'cena',
    estado: 'activo',
    fechaCreacion: today,
  },
]

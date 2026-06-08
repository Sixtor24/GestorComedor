import { RegistroComida } from '@/domain/models/registro-comida'

export const registrosComida: RegistroComida[] = [
  {
    idRegistro: 1,
    idMenu: 2,
    idPersonal: 6,
    departamentoPersonal: 'Operaciones',
    cantidad: 85,
    idHorario: 2,
    fechaRegistro: new Date().toISOString().split('T')[0],
  },
  {
    idRegistro: 2,
    idMenu: 1,
    idPersonal: 6,
    departamentoPersonal: 'Administración',
    cantidad: 42,
    idHorario: 1,
    fechaRegistro: new Date().toISOString().split('T')[0],
  },
]

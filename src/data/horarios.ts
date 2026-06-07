import { HorarioServicio } from '@/domain/models/horario-servicio'

export const horarios: HorarioServicio[] = [
  {
    idHorario: 1,
    tipoComida: 'desayuno',
    estado: 'activo',
    diasSemana: 'Lun-Vie',
    horaInicio: '06:30',
    horaFin: '09:00',
  },
  {
    idHorario: 2,
    tipoComida: 'almuerzo',
    estado: 'activo',
    diasSemana: 'Lun-Vie',
    horaInicio: '11:30',
    horaFin: '14:00',
  },
  {
    idHorario: 3,
    tipoComida: 'merienda',
    estado: 'activo',
    diasSemana: 'Lun-Vie',
    horaInicio: '15:30',
    horaFin: '17:00',
  },
  {
    idHorario: 4,
    tipoComida: 'cena',
    estado: 'activo',
    diasSemana: 'Lun-Sáb',
    horaInicio: '18:00',
    horaFin: '20:00',
  },
]

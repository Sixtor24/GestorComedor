import { Schedule } from '@/domain/models/schedule'

export const schedules: Schedule[] = [
  {
    id: '1',
    type: 'breakfast',
    label: 'Desayuno',
    startTime: '07:00',
    endTime: '09:00',
  },
  {
    id: '2',
    type: 'lunch',
    label: 'Almuerzo',
    startTime: '12:00',
    endTime: '14:00',
  },
  {
    id: '3',
    type: 'snack',
    label: 'Merienda',
    startTime: '16:00',
    endTime: '17:30',
  },
  {
    id: '4',
    type: 'dinner',
    label: 'Cena',
    startTime: '19:00',
    endTime: '21:00',
  },
]

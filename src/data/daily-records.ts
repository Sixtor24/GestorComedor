import { DailyRecord } from '@/domain/models/daily-record'

const today = new Date().toISOString().split('T')[0]

export const dailyRecords: DailyRecord[] = [
  {
    id: '1',
    date: today,
    mealType: 'breakfast',
    mealLabel: 'Desayuno',
    mealsProduced: 50,
    mealsServed: 45,
    registeredBy: 'María Supervisora',
    registeredAt: `${today}T08:30:00`,
  },
  {
    id: '2',
    date: today,
    mealType: 'lunch',
    mealLabel: 'Almuerzo',
    mealsProduced: 160,
    mealsServed: 145,
    registeredBy: 'María Supervisora',
    registeredAt: `${today}T14:15:00`,
  },
  {
    id: '3',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    mealType: 'dinner',
    mealLabel: 'Cena',
    mealsProduced: 42,
    mealsServed: 38,
    registeredBy: 'Juan Supervisor',
    registeredAt: new Date(Date.now() - 86400000).toISOString().split('T')[0] + 'T20:15:00',
  },
]

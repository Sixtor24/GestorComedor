import { MealType } from './menu'

export interface DailyRecord {
  id: string
  date: string
  mealType: MealType
  mealLabel: string
  mealsProduced: number
  mealsServed: number
  registeredBy: string
  registeredAt: string
}

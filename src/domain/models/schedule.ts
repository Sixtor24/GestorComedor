import { MealType } from './menu'

export interface Schedule {
  id: string
  type: MealType
  label: string
  startTime: string
  endTime: string
}

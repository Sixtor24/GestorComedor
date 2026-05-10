export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export interface MenuItem {
  id: string
  type: MealType
  label: string
  date: string
  dishes: string[]
}

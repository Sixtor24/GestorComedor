export type TipoComida = 'desayuno' | 'almuerzo' | 'merienda' | 'cena'

export const TIPOS_COMIDA: TipoComida[] = ['desayuno', 'almuerzo', 'merienda', 'cena']

export const TIPO_COMIDA_LABELS: Record<TipoComida, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  merienda: 'Merienda',
  cena: 'Cena',
}

/** Mapeo legacy inglés → ER español */
export const LEGACY_MEAL_TYPE_MAP: Record<string, TipoComida> = {
  breakfast: 'desayuno',
  lunch: 'almuerzo',
  snack: 'merienda',
  dinner: 'cena',
}

import { Coffee, UtensilsCrossed, Cookie, Moon } from 'lucide-react'
import { TipoComida } from '@/domain/models/tipo-comida'

export const TIPO_COMIDA_ICON: Record<TipoComida, typeof Coffee> = {
  desayuno: Coffee,
  almuerzo: UtensilsCrossed,
  merienda: Cookie,
  cena: Moon,
}

export const TIPO_COMIDA_COLOR: Record<TipoComida, string> = {
  desayuno: 'bg-orange-100 text-orange-600',
  almuerzo: 'bg-blue-100 text-blue-600',
  merienda: 'bg-purple-100 text-purple-600',
  cena: 'bg-slate-200 text-slate-600',
}

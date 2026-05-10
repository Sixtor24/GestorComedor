export interface Material {
  id: string
  code: string
  name: string
  stock: number
  minStock: number
  unit: string
}

export interface RawMaterial {
  id: string
  code: string
  name: string
  quantity: number
  unit: string
  minStock: number
}

export type StockStatus = 'ok' | 'low' | 'critical'

export function getStockStatus(current: number, min: number): StockStatus {
  if (current <= min * 0.25) return 'critical'
  if (current <= min) return 'low'
  return 'ok'
}

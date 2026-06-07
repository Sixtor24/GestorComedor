export type MovementType = 'entrada' | 'salida' | 'ajuste'

export interface Movement {
  id: string
  rawMaterialId: string
  usuarioId: string
  type: MovementType
  quantity: number
  previousStock: number
  newStock: number
  date: string
  reason: string
  dailyRecordId?: string
  menuId?: string
}

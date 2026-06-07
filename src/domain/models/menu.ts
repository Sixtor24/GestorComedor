import { EstadoEntidad } from './personal'
import { TipoComida } from './tipo-comida'

export interface Menu {
  idMenu: number
  idUsuario: number
  descripcion: string
  tipoComida: TipoComida
  estado: EstadoEntidad
  fechaCreacion: string
  nombre: string
}

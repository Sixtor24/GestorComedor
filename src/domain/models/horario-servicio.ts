import { EstadoEntidad } from './personal'
import { TipoComida } from './tipo-comida'

export interface HorarioServicio {
  idHorario: number
  nombreHorario?: string
  tipoComida: TipoComida
  estado: EstadoEntidad
  diasSemana: string
  horaInicio: string
  horaFin: string
}

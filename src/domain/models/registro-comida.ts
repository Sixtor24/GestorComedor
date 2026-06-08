export interface RegistroComida {
  idRegistro: number
  idMenu: number
  idPersonal: number
  departamentoPersonal: string
  cantidad: number
  idHorario: number
  fechaRegistro?: string
}

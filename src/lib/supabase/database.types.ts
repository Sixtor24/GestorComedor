export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      personal: {
        Row: {
          id_personal: number
          nombres_apellidos: string
          tipo_documento: 'V' | 'E' | 'J' | 'G'
          numero_documento: number
          tipo_personal: 'empresa' | 'comedor'
          cargo: string
          estado: 'activo' | 'inactivo'
          fecha_ingreso: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['personal']['Row'], 'id_personal' | 'created_at'> & {
          id_personal?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['personal']['Insert']>
        Relationships: []
      }
      usuario: {
        Row: {
          id_usuario: number
          auth_user_id: string | null
          nombre_usuario: string
          email: string | null
          estado: 'activo' | 'inactivo'
          rol: 'admin' | 'supervisor'
          fecha_creacion: string
          ultimo_acceso: string | null
          id_personal: number | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['usuario']['Row'], 'id_usuario' | 'created_at' | 'fecha_creacion'> & {
          id_usuario?: number
          fecha_creacion?: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['usuario']['Insert']>
      }
      materia_prima: {
        Row: {
          id_materia_prima: number
          nombre: string
          codigo: number
          descripcion: string
          categoria: string
          tipo_item: 'material' | 'alimento'
          fecha_vencimiento: string
          requiere_refrigeracion: boolean
          stock_minimo: number
          id_movimiento: number | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['materia_prima']['Row'], 'id_materia_prima' | 'created_at'> & {
          id_materia_prima?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['materia_prima']['Insert']>
      }
      horario_servicio: {
        Row: {
          id_horario: number
          nombre_horario: string
          tipo_comida: 'desayuno' | 'almuerzo' | 'merienda' | 'cena'
          dias_semana: string
          hora_inicio: string
          hora_fin: string
          estado: 'activo' | 'inactivo'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['horario_servicio']['Row'], 'id_horario' | 'created_at'> & {
          id_horario?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['horario_servicio']['Insert']>
      }
      menu: {
        Row: {
          id_menu: number
          id_usuario: number
          nombre: string
          descripcion: string
          tipo_comida: 'desayuno' | 'almuerzo' | 'merienda' | 'cena'
          estado: 'activo' | 'inactivo'
          fecha_creacion: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['menu']['Row'], 'id_menu' | 'created_at' | 'fecha_creacion'> & {
          id_menu?: number
          fecha_creacion?: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['menu']['Insert']>
      }
      detalle_menu: {
        Row: {
          id_detalle_menu: number
          id_menu: number
          id_materia_prima: number
          unidad_medida: string
          cantidad_porcion: number
        }
        Insert: Omit<Database['public']['Tables']['detalle_menu']['Row'], 'id_detalle_menu'> & {
          id_detalle_menu?: number
        }
        Update: Partial<Database['public']['Tables']['detalle_menu']['Insert']>
      }
      movimiento: {
        Row: {
          id_movimiento: number
          id_usuario: number
          id_materia_prima: number
          tipo_movimiento: 'entrada' | 'salida' | 'ajuste'
          cantidad: number
          stock_anterior: number
          stock_nuevo: number
          motivo: string
          fecha_movimiento: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['movimiento']['Row'], 'id_movimiento' | 'created_at'> & {
          id_movimiento?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['movimiento']['Insert']>
      }
      registro_comida: {
        Row: {
          id_registro: number
          id_menu: number
          id_personal: number
          departamento_personal: string
          cantidad: number
          id_horario: number
          fecha_registro: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['registro_comida']['Row'], 'id_registro' | 'created_at'> & {
          id_registro?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['registro_comida']['Insert']>
      }
      reporte: {
        Row: {
          id_reporte: number
          id_usuario: number
          tipo_reporte: string
          fecha_inicio: string
          fecha_fin: string
          total_comidas: number
          id_registro: number | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['reporte']['Row'], 'id_reporte' | 'created_at'> & {
          id_reporte?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['reporte']['Insert']>
      }
    }
    Views: {
      v_inventario_materia_prima: {
        Relationships: []
        Row: {
          id_materia_prima: number
          nombre: string
          codigo: number
          descripcion: string
          categoria: string
          tipo_item: 'material' | 'alimento'
          fecha_vencimiento: string
          requiere_refrigeracion: boolean
          stock_minimo: number
          id_movimiento: number | null
          stock_actual: number
        }
      }
    }
    Functions: {
      registrar_consumo_menu: {
        Args: { p_id_menu: number; p_id_usuario: number; p_porciones?: number }
        Returns: Json
      }
    }
  }
}

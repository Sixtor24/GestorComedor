-- RLS, helper functions, views and stored procedures for GestorComedor

-- Helper: get current user's rol from usuario table
CREATE OR REPLACE FUNCTION public.get_user_rol()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT rol::text
  FROM usuario
  WHERE auth_user_id = auth.uid()
    AND estado = 'activo'
  LIMIT 1;
$$;

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT get_user_rol() = 'admin';
$$;

-- Helper: check if current user is supervisor or admin
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT get_user_rol() IN ('admin', 'supervisor');
$$;

-- Inventory view: latest stock per materia prima
CREATE OR REPLACE VIEW public.v_inventario_materia_prima AS
SELECT
  mp.id_materia_prima,
  mp.nombre,
  mp.codigo,
  mp.descripcion,
  mp.categoria,
  mp.tipo_item,
  mp.fecha_vencimiento,
  mp.requiere_refrigeracion,
  mp.stock_minimo,
  mp.id_movimiento,
  COALESCE(lm.stock_nuevo, 0)::float AS stock_actual
FROM materia_prima mp
LEFT JOIN LATERAL (
  SELECT m.stock_nuevo
  FROM movimiento m
  WHERE m.id_materia_prima = mp.id_materia_prima
  ORDER BY m.fecha_movimiento DESC, m.id_movimiento DESC
  LIMIT 1
) lm ON true;

-- Atomic menu consumption: deduct inventory when menu is saved
CREATE OR REPLACE FUNCTION public.registrar_consumo_menu(
  p_id_menu int,
  p_id_usuario int,
  p_porciones int DEFAULT 1
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_detalle record;
  v_stock_actual float;
  v_stock_anterior float;
  v_stock_nuevo float;
  v_mov_id int;
  v_count int := 0;
  v_ingredients text[] := ARRAY[]::text[];
  v_today date := CURRENT_DATE;
BEGIN
  IF NOT is_staff() THEN
    RAISE EXCEPTION 'No autorizado';
  END IF;

  FOR v_detalle IN
    SELECT dm.id_materia_prima, dm.cantidad_porcion, dm.unidad_medida, mp.nombre
    FROM detalle_menu dm
    JOIN materia_prima mp ON mp.id_materia_prima = dm.id_materia_prima
    WHERE dm.id_menu = p_id_menu
  LOOP
    SELECT COALESCE(stock_actual, 0) INTO v_stock_actual
    FROM v_inventario_materia_prima
    WHERE id_materia_prima = v_detalle.id_materia_prima;

    v_stock_anterior := v_stock_actual;
    v_stock_nuevo := GREATEST(0, v_stock_anterior - (v_detalle.cantidad_porcion * p_porciones));

    INSERT INTO movimiento (
      id_usuario, id_materia_prima, tipo_movimiento,
      cantidad, stock_anterior, stock_nuevo, motivo, fecha_movimiento
    ) VALUES (
      p_id_usuario, v_detalle.id_materia_prima, 'salida',
      (v_detalle.cantidad_porcion * p_porciones), v_stock_anterior, v_stock_nuevo,
      'Consumo por menú planificado (S2)', v_today
    ) RETURNING id_movimiento INTO v_mov_id;

    UPDATE materia_prima SET id_movimiento = v_mov_id
    WHERE id_materia_prima = v_detalle.id_materia_prima;

    v_count := v_count + 1;
    v_ingredients := array_append(v_ingredients, v_detalle.nombre);
  END LOOP;

  RETURN json_build_object(
    'movements_created', v_count,
    'affected_ingredients', v_ingredients
  );
END;
$$;

-- Enable RLS on all tables
ALTER TABLE personal ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE materia_prima ENABLE ROW LEVEL SECURITY;
ALTER TABLE horario_servicio ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimiento ENABLE ROW LEVEL SECURITY;
ALTER TABLE registro_comida ENABLE ROW LEVEL SECURITY;
ALTER TABLE reporte ENABLE ROW LEVEL SECURITY;

-- PERSONAL: admin only
CREATE POLICY personal_select_admin ON personal FOR SELECT USING (is_admin());
CREATE POLICY personal_insert_admin ON personal FOR INSERT WITH CHECK (is_admin());
CREATE POLICY personal_update_admin ON personal FOR UPDATE USING (is_admin());
CREATE POLICY personal_delete_admin ON personal FOR DELETE USING (is_admin());

-- USUARIO: admin full; users can read own profile
CREATE POLICY usuario_select_own ON usuario FOR SELECT USING (
  auth_user_id = auth.uid() OR is_admin()
);
CREATE POLICY usuario_insert_admin ON usuario FOR INSERT WITH CHECK (is_admin());
CREATE POLICY usuario_update_admin ON usuario FOR UPDATE USING (is_admin());
CREATE POLICY usuario_update_own ON usuario FOR UPDATE USING (auth_user_id = auth.uid());

-- MATERIA_PRIMA: staff read/write
CREATE POLICY materia_prima_select ON materia_prima FOR SELECT USING (is_staff());
CREATE POLICY materia_prima_insert ON materia_prima FOR INSERT WITH CHECK (is_staff());
CREATE POLICY materia_prima_update ON materia_prima FOR UPDATE USING (is_staff());
CREATE POLICY materia_prima_delete ON materia_prima FOR DELETE USING (is_admin());

-- HORARIO_SERVICIO: staff
CREATE POLICY horario_select ON horario_servicio FOR SELECT USING (is_staff());
CREATE POLICY horario_insert ON horario_servicio FOR INSERT WITH CHECK (is_staff());
CREATE POLICY horario_update ON horario_servicio FOR UPDATE USING (is_staff());
CREATE POLICY horario_delete ON horario_servicio FOR DELETE USING (is_admin());

-- MENU: staff
CREATE POLICY menu_select ON menu FOR SELECT USING (is_staff());
CREATE POLICY menu_insert ON menu FOR INSERT WITH CHECK (is_staff());
CREATE POLICY menu_update ON menu FOR UPDATE USING (is_staff());
CREATE POLICY menu_delete ON menu FOR DELETE USING (is_admin());

-- DETALLE_MENU: staff
CREATE POLICY detalle_menu_select ON detalle_menu FOR SELECT USING (is_staff());
CREATE POLICY detalle_menu_insert ON detalle_menu FOR INSERT WITH CHECK (is_staff());
CREATE POLICY detalle_menu_update ON detalle_menu FOR UPDATE USING (is_staff());
CREATE POLICY detalle_menu_delete ON detalle_menu FOR DELETE USING (is_staff());

-- MOVIMIENTO: staff
CREATE POLICY movimiento_select ON movimiento FOR SELECT USING (is_staff());
CREATE POLICY movimiento_insert ON movimiento FOR INSERT WITH CHECK (is_staff());

-- REGISTRO_COMIDA: staff
CREATE POLICY registro_select ON registro_comida FOR SELECT USING (is_staff());
CREATE POLICY registro_insert ON registro_comida FOR INSERT WITH CHECK (is_staff());
CREATE POLICY registro_update ON registro_comida FOR UPDATE USING (is_staff());

-- REPORTE: staff
CREATE POLICY reporte_select ON reporte FOR SELECT USING (is_staff());
CREATE POLICY reporte_insert ON reporte FOR INSERT WITH CHECK (is_staff());

-- Grant view access
GRANT SELECT ON v_inventario_materia_prima TO authenticated;
GRANT EXECUTE ON FUNCTION registrar_consumo_menu TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_rol TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin TO authenticated;
GRANT EXECUTE ON FUNCTION is_staff TO authenticated;

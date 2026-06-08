import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), { status: 401, headers: corsHeaders })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Token inválido' }), { status: 401, headers: corsHeaders })
    }

    const { data: profile } = await supabaseAdmin
      .from('usuario')
      .select('rol')
      .eq('auth_user_id', user.id)
      .single()

    if (profile?.rol !== 'admin') {
      return new Response(JSON.stringify({ error: 'Solo administradores pueden crear usuarios' }), { status: 403, headers: corsHeaders })
    }

    const { email, password, nombreUsuario, rol, idPersonal } = await req.json()

    if (rol === 'admin') {
      return new Response(
        JSON.stringify({ error: 'Solo puede existir un administrador. Cree cuentas con rol supervisor.' }),
        { status: 400, headers: corsHeaders }
      )
    }

    const { data: authData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (createError) {
      return new Response(JSON.stringify({ error: createError.message }), { status: 400, headers: corsHeaders })
    }

    const { data: usuario, error: insertError } = await supabaseAdmin
      .from('usuario')
      .insert({
        auth_user_id: authData.user.id,
        nombre_usuario: nombreUsuario,
        email,
        rol: 'supervisor',
        estado: 'activo',
        id_personal: idPersonal ?? null,
      })
      .select()
      .single()

    if (insertError) {
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return new Response(JSON.stringify({ error: insertError.message }), { status: 400, headers: corsHeaders })
    }

    return new Response(JSON.stringify({ usuario }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: corsHeaders })
  }
})

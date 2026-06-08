import { supabase, isSupabaseConfigured } from '@/lib/supabase/client'
import { supabaseApi } from '@/infrastructure/repositories/supabase-repository'
import { mockApi } from '@/infrastructure/repositories/mock-api'
import { UsuarioSesion, Rol } from '@/domain/models/usuario'

const MOCK_CREDENTIALS: Record<string, { password: string; rol: Rol; email?: string }> = {
  admin: { password: 'admin', rol: 'admin', email: 'admin@comedor.local' },
  supervisor: { password: 'supervisor', rol: 'supervisor', email: 'supervisor@comedor.local' },
}

export async function signIn(
  emailOrUsername: string,
  password: string,
  expectedRol: Rol
): Promise<UsuarioSesion | null> {
  const useMock = import.meta.env.VITE_USE_MOCK === 'true' || !isSupabaseConfigured()

  if (useMock) {
    const cred = MOCK_CREDENTIALS[emailOrUsername]
    if (!cred || cred.password !== password || cred.rol !== expectedRol) return null
    return mockApi.login(emailOrUsername, password)
  }

  const email = emailOrUsername.includes('@')
    ? emailOrUsername
    : `${emailOrUsername}@comedor.local`

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) return null

  const sesion = await supabaseApi.fetchUsuarioSesion(data.user.id)
  if (!sesion || sesion.rol !== expectedRol) {
    await supabase.auth.signOut()
    return null
  }

  await supabaseApi.updateUltimoAcceso(sesion.idUsuario)
  return sesion
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured() && import.meta.env.VITE_USE_MOCK !== 'true') {
    await supabase.auth.signOut()
  }
}

export async function restoreSession(): Promise<UsuarioSesion | null> {
  if (!isSupabaseConfigured() || import.meta.env.VITE_USE_MOCK === 'true') {
    return null
  }

  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) return null

  return supabaseApi.fetchUsuarioSesion(session.user.id)
}

export function onAuthStateChange(callback: (user: UsuarioSesion | null) => void) {
  if (!isSupabaseConfigured() || import.meta.env.VITE_USE_MOCK === 'true') {
    return () => {}
  }

  const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
    if (!session?.user) {
      callback(null)
      return
    }
    const sesion = await supabaseApi.fetchUsuarioSesion(session.user.id)
    callback(sesion)
  })

  return () => subscription.unsubscribe()
}

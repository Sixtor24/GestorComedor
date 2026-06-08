import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/auth-store'
import { signIn } from '@/lib/auth-service'
import { isSupabaseConfigured } from '@/lib/supabase/client'
import { usuarios } from '@/data/usuarios'
import { personal } from '@/data/personal'
import { cn } from '@/lib/utils'
import {
  Lock,
  User,
  LogIn,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  UtensilsCrossed,
} from 'lucide-react'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

const DEMO_ACCOUNTS = usuarios.map((u) => ({
  role: u.rol,
  username: u.nombreUsuario,
  email: u.email ?? `${u.nombreUsuario}@comedor.local`,
  password: u.contrasena,
  label: u.rol === 'admin' ? 'Admin' : 'Supervisor',
  name:
    personal.find((p) => p.idPersonal === u.idPersonal)?.nombresApellidos ?? u.nombreUsuario,
}))

const useSupabase = isSupabaseConfigured()

function LoginPage() {
  const navigate = useNavigate()
  const { setUser, incrementAttempts, loginAttempts, lockedUntil } = useAuthStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState<'admin' | 'supervisor'>('admin')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0)

  const isLocked = lockedUntil !== null && Date.now() < lockedUntil
  const attemptsLeft = Math.max(0, 3 - loginAttempts)

  useEffect(() => {
    if (!lockedUntil || Date.now() >= lockedUntil) {
      setLockSecondsLeft(0)
      return
    }

    const update = () => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000)
      setLockSecondsLeft(Math.max(0, remaining))
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [lockedUntil])

  const clearError = () => {
    if (error) setError('')
  }

  const fillDemoAccount = (role: 'admin' | 'supervisor') => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === role)
    if (!account) return
    setSelectedRole(role)
    setUsername(account.username)
    setPassword(account.password)
    setError('')
  }

  const handleUsernameChange = (value: string) => {
    setUsername(value)
    clearError()
    const match = DEMO_ACCOUNTS.find((a) => a.username === value)
    if (match) setSelectedRole(match.role)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLocked) {
      setError(`Cuenta bloqueada. Intenta de nuevo en ${lockSecondsLeft}s.`)
      return
    }
    if (!username || !password) {
      setError('Completa usuario y contraseña para continuar.')
      return
    }

    setLoading(true)
    setError('')

    const loginId = useSupabase
      ? (username.includes('@') ? username : DEMO_ACCOUNTS.find((a) => a.username === username)?.email ?? username)
      : username
    const user = await signIn(loginId, password, selectedRole)

    if (!user) {
      incrementAttempts()
      if (loginAttempts + 1 >= 3) {
        setError('Demasiados intentos fallidos. Cuenta bloqueada por 30 segundos.')
      } else {
        setError(
          `Usuario o contraseña incorrectos. Te quedan ${attemptsLeft - 1} intento${attemptsLeft - 1 === 1 ? '' : 's'}.`
        )
      }
    } else if (user.rol !== selectedRole) {
      incrementAttempts()
      const correctRole = user.rol === 'admin' ? 'Admin' : 'Supervisor'
      setError(`Estas credenciales pertenecen al rol ${correctRole}. Cambia el rol de acceso e intenta de nuevo.`)
    } else {
      setUser(user)
      navigate({ to: '/dashboard' })
    }
    setLoading(false)
  }

  return (
    <main className="grid grid-cols-1 md:grid-cols-2 min-h-screen bg-slate-50 md:bg-white">
      {/* Left - Visual */}
      <section className="hidden md:block relative h-full min-h-screen overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=80"
          alt="Comedor corporativo con servicio de buffet"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-primary/60 z-10" />
        <div className="relative z-20 h-full flex flex-col justify-between p-10 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
              <UtensilsCrossed className="text-white" size={22} />
            </div>
            <span className="text-white/90 font-semibold tracking-wide">GestorComedor</span>
          </div>

          <div className="max-w-md">
            <h2 className="text-4xl font-bold text-white mb-3 tracking-tight leading-tight">
              Sistema de Gestión de Comedor
            </h2>
            <p className="text-white/80 text-base leading-relaxed">
              Soluciones de precisión para la gestión integral de servicios gastronómicos corporativos.
            </p>
          </div>
        </div>
      </section>

      {/* Right - Form */}
      <section className="flex flex-col items-center justify-center p-6 lg:p-10">
        <div className="w-full max-w-[440px]">
          {/* Mobile branding */}
          <div className="md:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md">
              <UtensilsCrossed className="text-white" size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-primary leading-none">GestorComedor</p>
              <p className="text-xs text-muted-foreground mt-0.5">Acceso al sistema</p>
            </div>
          </div>

          <div className="bg-white md:bg-transparent rounded-2xl md:rounded-none shadow-lg md:shadow-none border border-slate-100 md:border-0 p-6 md:p-0">
            <div className="mb-6 text-center md:text-left">
              <h1 className="text-2xl font-semibold text-primary mb-1">Bienvenido de nuevo</h1>
              <p className="text-sm text-muted-foreground">
                Ingresa tus credenciales para acceder al panel de operaciones.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Role Selector */}
              <div>
                <label className="text-xs font-bold text-secondary uppercase tracking-wider block mb-2">
                  Rol de acceso
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-muted rounded-xl">
                  {DEMO_ACCOUNTS.map((account) => (
                    <button
                      key={account.role}
                      type="button"
                      onClick={() => {
                        setSelectedRole(account.role)
                        clearError()
                      }}
                      className={cn(
                        'flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all',
                        selectedRole === account.role
                          ? 'bg-white text-primary shadow-sm ring-1 ring-primary/20'
                          : 'text-muted-foreground hover:text-secondary'
                      )}
                    >
                      {account.role === 'admin' ? <ShieldCheck size={16} /> : <Eye size={16} />}
                      <span>{account.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Username */}
              <div className="space-y-1.5">
                <label htmlFor="username" className="text-xs font-bold text-secondary uppercase tracking-wider block">
                  {useSupabase ? 'Correo o usuario' : 'Usuario'}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder={useSupabase ? 'admin@comedor.local' : 'Nombre de usuario'}
                    aria-invalid={!!error}
                    className={cn(
                      'w-full pl-10 pr-4 py-3 bg-muted border rounded-xl focus:ring-2 focus:ring-primary focus:border-primary text-sm transition-colors',
                      error ? 'border-red-300' : 'border-border'
                    )}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label htmlFor="password" className="text-xs font-bold text-secondary uppercase tracking-wider block">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      clearError()
                    }}
                    placeholder="••••••••"
                    aria-invalid={!!error}
                    className={cn(
                      'w-full pl-10 pr-11 py-3 bg-muted border rounded-xl focus:ring-2 focus:ring-primary focus:border-primary text-sm transition-colors',
                      error ? 'border-red-300' : 'border-border'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-secondary transition-colors"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-1 duration-200"
                >
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !!isLocked}
                className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Verificando...</span>
                  </>
                ) : isLocked ? (
                  <span>Espera {lockSecondsLeft}s</span>
                ) : (
                  <>
                    <span>Iniciar Sesión</span>
                    <LogIn size={18} />
                  </>
                )}
              </button>
            </form>
          </div>

          <footer className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              © 2026 - 2026 GestorComedor. Todos los derechos reservados.
            </p>
          </footer>
        </div>
      </section>
    </main>
  )
}

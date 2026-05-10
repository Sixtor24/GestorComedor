import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useAuthStore } from '@/store/auth-store'
import { mockApi } from '@/infrastructure/repositories/mock-api'
import { Lock, User, LogIn, ShieldCheck, Eye } from 'lucide-react'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const { setUser, incrementAttempts, loginAttempts, lockedUntil } = useAuthStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState<'admin' | 'supervisor'>('admin')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isLocked = lockedUntil && Date.now() < lockedUntil

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLocked) {
      setError('Cuenta bloqueada temporalmente. Intente en 30 segundos.')
      return
    }
    if (!username || !password) {
      setError('Todos los campos son obligatorios.')
      return
    }

    setLoading(true)
    setError('')

    const user = await mockApi.login(username, password)

    if (user && user.role === selectedRole) {
      setUser({
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        avatarUrl: user.avatarUrl,
      })
      navigate({ to: '/dashboard' })
    } else {
      incrementAttempts()
      if (loginAttempts + 1 >= 3) {
        setError('Demasiados intentos fallidos. Cuenta bloqueada por 30 segundos.')
      } else {
        setError('Credenciales inválidas o rol incorrecto.')
      }
    }
    setLoading(false)
  }

  return (
    <main className="grid grid-cols-1 md:grid-cols-2 min-h-screen">
      {/* Left - Visual */}
      <section className="hidden md:block relative h-full">
        <div className="absolute inset-0 bg-primary opacity-90 z-10" />
        <div className="relative z-20 h-full flex flex-col justify-end p-8 bg-gradient-to-t from-primary to-transparent">
          <div className="max-w-md">
            <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">
              Sistema de Gestión de Comedor
            </h2>
            <p className="text-white/80 text-base">
              Soluciones de precisión para la gestión integral de servicios gastronómicos corporativos.
            </p>
          </div>
        </div>
      </section>

      {/* Right - Form */}
      <section className="flex flex-col items-center justify-center p-6 lg:p-8 bg-white">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 text-center md:text-left">
            <h1 className="text-2xl font-semibold text-primary mb-1">Bienvenido de nuevo</h1>
            <p className="text-sm text-muted-foreground">
              Ingrese sus credenciales para acceder al sistema.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selector */}
            <div>
              <label className="text-xs font-bold text-secondary uppercase tracking-wider block mb-2">
                Rol de acceso
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('admin')}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 transition-all ${
                    selectedRole === 'admin'
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-white text-secondary hover:border-primary'
                  }`}
                >
                  <ShieldCheck size={16} />
                  <span className="text-sm font-semibold">Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('supervisor')}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 transition-all ${
                    selectedRole === 'supervisor'
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-white text-secondary hover:border-primary'
                  }`}
                >
                  <Eye size={16} />
                  <span className="text-sm font-semibold">Supervisor</span>
                </button>
              </div>
            </div>

            {/* Username */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-secondary uppercase tracking-wider block">
                Usuario
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nombre de usuario"
                  className="w-full pl-10 pr-4 py-3 bg-muted border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-secondary uppercase tracking-wider block">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-muted border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
                {error}
              </div>
            )}

            {/* Options */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input type="checkbox" className="rounded border-border" />
                Recordarme
              </label>
              <a href="#" className="text-sm font-semibold text-primary hover:underline">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !!isLocked}
              className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Cargando...' : 'Iniciar Sesión'}</span>
              {!loading && <LogIn size={18} />}
            </button>
          </form>

          <footer className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              © 2024 Sistema de Gestión de Comedor. Todos los derechos reservados.
            </p>
          </footer>
        </div>
      </section>
    </main>
  )
}

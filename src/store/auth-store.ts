import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { UsuarioSesion } from '@/domain/models/usuario'
import { normalizeUsuarioSesion } from '@/lib/auth-utils'

interface AuthState {
  user: UsuarioSesion | null
  loginAttempts: number
  lockedUntil: number | null
  setUser: (user: UsuarioSesion | null) => void
  incrementAttempts: () => void
  resetAttempts: () => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loginAttempts: 0,
      lockedUntil: null,
      setUser: (user) =>
        set({ user: user ? normalizeUsuarioSesion(user) : null, loginAttempts: 0, lockedUntil: null }),
      incrementAttempts: () =>
        set((state) => {
          const attempts = state.loginAttempts + 1
          return {
            loginAttempts: attempts,
            lockedUntil: attempts >= 3 ? Date.now() + 30000 : null,
          }
        }),
      resetAttempts: () => set({ loginAttempts: 0, lockedUntil: null }),
      logout: () => set({ user: null, loginAttempts: 0, lockedUntil: null }),
    }),
    {
      name: 'auth-storage',
      version: 1,
      migrate: (persisted) => {
        const state = persisted as AuthState
        if (state?.user) {
          state.user = normalizeUsuarioSesion(state.user)
        }
        return state
      },
      onRehydrateStorage: () => (state) => {
        if (!state?.user) return
        const normalized = normalizeUsuarioSesion(state.user)
        if (!normalized) {
          state.logout()
          return
        }
        if (
          normalized.nombresApellidos !== state.user.nombresApellidos ||
          normalized.rol !== state.user.rol ||
          normalized.idUsuario !== state.user.idUsuario
        ) {
          state.setUser(normalized)
        }
      },
    }
  )
)

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AuthenticatedUser } from '@/domain/models/user'

interface AuthState {
  user: AuthenticatedUser | null
  loginAttempts: number
  lockedUntil: number | null
  setUser: (user: AuthenticatedUser | null) => void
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
      setUser: (user) => set({ user, loginAttempts: 0, lockedUntil: null }),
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
    }
  )
)

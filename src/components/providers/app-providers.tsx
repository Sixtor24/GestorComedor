import { useEffect } from 'react'
import { Toaster } from 'sonner'
import { onAuthStateChange } from '@/lib/auth-service'
import { useAuthStore } from '@/store/auth-store'

export function AppProviders({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser)

  useEffect(() => {
    return onAuthStateChange((user) => {
      if (user) setUser(user)
    })
  }, [setUser])

  return (
    <>
      {children}
      <Toaster richColors position="top-right" closeButton />
    </>
  )
}

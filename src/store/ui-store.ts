import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  sidebarOpen: boolean
  notificationVisible: boolean
  notificationMessage: string
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  showNotification: (message: string) => void
  hideNotification: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      notificationVisible: false,
      notificationMessage: '',
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      showNotification: (message) =>
        set({ notificationVisible: true, notificationMessage: message }),
      hideNotification: () => set({ notificationVisible: false }),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({ sidebarOpen: state.sidebarOpen }),
    }
  )
)

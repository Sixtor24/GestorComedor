import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  notificationVisible: boolean
  notificationMessage: string
  toggleSidebar: () => void
  showNotification: (message: string) => void
  hideNotification: () => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  notificationVisible: true,
  notificationMessage: 'El menú de la cena ha sido actualizado.',
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  showNotification: (message) =>
    set({ notificationVisible: true, notificationMessage: message }),
  hideNotification: () => set({ notificationVisible: false }),
}))

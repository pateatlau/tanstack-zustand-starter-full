import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark'
interface UIState {
  theme: Theme
  filter: string
  setFilter: (s: string) => void
  toggleTheme: () => void
}

export const useAppStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'light',
      filter: '',
      setFilter: (filter) => set({ filter }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
    }),
    { name: 'app-ui', version: 1, partialize: (s) => ({ theme: s.theme }) }
  )
)

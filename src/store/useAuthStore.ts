import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, AuthTokens } from '@/types/auth'

type AuthState = {
  user: User | null
  tokens: AuthTokens | null
  isAuthenticated: boolean
  setSession: (user: User, tokens: AuthTokens) => void
  setTokens: (tokens: AuthTokens | null) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      setSession: (user, tokens) => set({ user, tokens, isAuthenticated: true }),
      setTokens: (tokens) => set((s) => ({ tokens, isAuthenticated: !!(s.user || tokens) })),
      clearSession: () => set({ user: null, tokens: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-session',
      version: 2,
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    }
  )
)

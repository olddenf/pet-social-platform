import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '../lib/api'

interface User {
  id: number
  username: string
  email: string
  nickname: string | null
  avatar: string | null
  bio: string | null
  role: string
  coins: number
  level: number
  exp: number
  followers_count: number
  following_count: number
  likes_received: number
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setUser: (user: User) => void
  setToken: (token: string) => void
  login: (username: string, password: string) => Promise<void>
  register: (data: { username: string; email: string; password: string; nickname?: string }) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token, isAuthenticated: true }),
      
      login: async (username, password) => {
        const response = await api.post('/auth/login', { username, password })
        const { access_token } = response.data
        set({ token: access_token, isAuthenticated: true })
        
        // 获取用户信息
        const userResponse = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${access_token}` }
        })
        set({ user: userResponse.data })
      },
      
      register: async (data) => {
        const response = await api.post('/auth/register', data)
        const { access_token } = response.data
        set({ token: access_token, isAuthenticated: true })
        
        // 获取用户信息
        const userResponse = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${access_token}` }
        })
        set({ user: userResponse.data })
      },
      
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false })
      },
      
      updateUser: (data) => {
        const { user } = get()
        if (user) {
          set({ user: { ...user, ...data } })
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)

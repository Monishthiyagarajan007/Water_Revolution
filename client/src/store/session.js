import { create } from 'zustand'
import { isTokenExpired, refreshSession } from '../services/auth.js'

const STORAGE_KEY = 'aquaswift_session'

function loadPersistedSession() {
  if (typeof window === 'undefined') {
    return { user: null, accessToken: null, refreshToken: null, remember: false }
  }
  for (const [storage, remember] of [[window.localStorage, true], [window.sessionStorage, false]]) {
    try {
      const raw = storage.getItem(STORAGE_KEY)
      if (!raw) continue
      const parsed = JSON.parse(raw)
      if (parsed?.accessToken && parsed?.user) {
        return {
          user: parsed.user,
          accessToken: parsed.accessToken,
          refreshToken: parsed.refreshToken || null,
          remember,
        }
      }
    } catch {
      storage.removeItem(STORAGE_KEY)
    }
  }
  return { user: null, accessToken: null, refreshToken: null, remember: false }
}

function clearStorages() {
  if (typeof window === 'undefined') return
  try { window.localStorage.removeItem(STORAGE_KEY) } catch {}
  try { window.sessionStorage.removeItem(STORAGE_KEY) } catch {}
}

function persistSession({ user, accessToken, refreshToken, remember }) {
  clearStorages()
  if (typeof window === 'undefined') return
  const target = remember ? window.localStorage : window.sessionStorage
  try {
    target.setItem(STORAGE_KEY, JSON.stringify({ user, accessToken, refreshToken }))
  } catch {}
}

const initial = loadPersistedSession()

export const useSessionStore = create((set, get) => ({
  user: initial.user,
  accessToken: initial.accessToken,
  refreshToken: initial.refreshToken,
  remember: initial.remember,
  isBootstrapping: true,

  setSession: (session, remember = get().remember ?? true) => {
    const next = {
      user: session.user,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken || null,
      remember: Boolean(remember),
    }
    persistSession(next)
    set(next)
  },

  clearSession: () => {
    clearStorages()
    set({ user: null, accessToken: null, refreshToken: null, remember: false })
  },

  bootstrapSession: async () => {
    const minDelay = new Promise((resolve) => window.setTimeout(resolve, 260))
    const { user, accessToken, refreshToken, remember } = get()

    try {
      if (accessToken && user) {
        if (isTokenExpired(accessToken)) {
          if (refreshToken) {
            try {
              const refreshed = await refreshSession(refreshToken)
              const next = {
                user: refreshed.user,
                accessToken: refreshed.accessToken,
                refreshToken: refreshed.refreshToken || refreshToken,
                remember,
              }
              persistSession(next)
              set(next)
            } catch {
              clearStorages()
              set({ user: null, accessToken: null, refreshToken: null, remember: false })
            }
          } else {
            clearStorages()
            set({ user: null, accessToken: null, refreshToken: null, remember: false })
          }
        }
      }
    } finally {
      await minDelay
      set({ isBootstrapping: false })
    }
  },
}))

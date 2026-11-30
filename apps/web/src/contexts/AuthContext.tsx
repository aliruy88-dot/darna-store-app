import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi, clearToken, getToken, setToken } from '@/lib/api';
import type { ProfilePayload, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  updateUser: (data: ProfilePayload) => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);
const USER_KEY = 'darna_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { const raw = localStorage.getItem(USER_KEY); return raw ? JSON.parse(raw) as User : null; } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(getToken()));

  const persistUser = (value: User | null) => { setUser(value); if (value) localStorage.setItem(USER_KEY, JSON.stringify(value)); else localStorage.removeItem(USER_KEY); };
  const refresh = async () => {
    if (!getToken()) { persistUser(null); setLoading(false); return; }
    try { const me = await authApi.me(); persistUser(me); }
    catch { clearToken(); persistUser(null); }
    finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);
  const login = async (email: string, password: string) => { const result = await authApi.login({ email, password }); setToken(result.token); persistUser(result.user); };
  const register = async (name: string, email: string, password: string, phone?: string) => { const result = await authApi.register({ name, email, password, phone }); setToken(result.token); persistUser(result.user); };
  const logout = () => { clearToken(); persistUser(null); };
  const updateUser = async (data: ProfilePayload) => { const next = await authApi.update(data); persistUser(next); };
  const value = useMemo(() => ({ user, loading, login, register, logout, refresh, updateUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used inside AuthProvider'); return context; }

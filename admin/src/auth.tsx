import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { setToken } from './api';

export type Admin = { id: number; name: string; email: string; role: 'super_admin' | 'moderator' | 'support' };

type AuthState = {
  admin: Admin | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMe = useCallback(async () => {
    try {
      const res = await api.get('/me');
      setAdmin(res.data);
    } catch {
      setAdmin(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      setLoading(false);
      return;
    }
    loadMe();
  }, [loadMe]);

  useEffect(() => {
    const onUnauthorized = () => setAdmin(null);
    window.addEventListener('admin:unauthorized', onUnauthorized);
    return () => window.removeEventListener('admin:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      const res = await api.post('/login', { email, password });
      setToken(res.data.token);
      setAdmin(res.data.admin);
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
  }, []);

  return <AuthContext.Provider value={{ admin, loading, error, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function canModerate(role?: string) {
  return role === 'super_admin' || role === 'moderator';
}

export function isSuperAdmin(role?: string) {
  return role === 'super_admin';
}

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../lib/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(() => {
    try { return JSON.parse(localStorage.getItem('govexam_user')); } catch { return null; }
  });
  const [loading,   setLoading]   = useState(true);

  // Validate token on mount
  useEffect(() => {
    const token = localStorage.getItem('govexam_token');
    if (!token) { setLoading(false); return; }
    authService.me()
      .then(r => { setUser(r.data.user); localStorage.setItem('govexam_user', JSON.stringify(r.data.user)); })
      .catch(() => { localStorage.removeItem('govexam_token'); localStorage.removeItem('govexam_user'); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await authService.login({ email, password });
    localStorage.setItem('govexam_token', r.data.token);
    localStorage.setItem('govexam_user',  JSON.stringify(r.data.user));
    setUser(r.data.user);
    toast.success(`Welcome back, ${r.data.user.name}! 👋`);
    return r.data.user;
  }, []);

  const register = useCallback(async (data) => {
    const r = await authService.register(data);
    localStorage.setItem('govexam_token', r.data.token);
    localStorage.setItem('govexam_user',  JSON.stringify(r.data.user));
    setUser(r.data.user);
    toast.success('Account created! Welcome aboard 🎉');
    return r.data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('govexam_token');
    localStorage.removeItem('govexam_user');
    setUser(null);
    toast('Logged out');
  }, []);

  const updateUser = useCallback((updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('govexam_user', JSON.stringify(updated));
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

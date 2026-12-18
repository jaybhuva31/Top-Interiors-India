import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('imi_token') || sessionStorage.getItem('imi_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await authService.getMe();
      if (me && typeof me === 'object' && !Array.isArray(me) && me.id) {
        setUser(me);
      } else {
        setUser(null);
      }
    } catch {
      localStorage.removeItem('imi_token');
      sessionStorage.removeItem('imi_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const saveSession = (token, userData, remember = true) => {
    localStorage.removeItem('imi_token');
    sessionStorage.removeItem('imi_token');
    if (remember) {
      localStorage.setItem('imi_token', token);
    } else {
      sessionStorage.setItem('imi_token', token);
    }
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('imi_token');
    sessionStorage.removeItem('imi_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, saveSession, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

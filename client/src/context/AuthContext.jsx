import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AUTH_EXPIRED_EVENT, authApi, TOKEN_KEY } from '../lib/api';

const AuthContext = createContext(null);

export const roleHome = (user) => {
  if (!user) return '/login';
  if (user.role === 'merchant') return '/merchant';
  if (user.role === 'admin') return '/admin';
  return '/';
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setStore(null);
  }, []);

  const applySession = useCallback((data) => {
    if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    setStore(data.store || null);
  }, []);

  const refreshSession = useCallback(async () => {
    const data = await authApi.me();
    setUser(data.user);
    setStore(data.store || null);
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setInitializing(false);
      return undefined;
    }

    authApi
      .me()
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setStore(data.store || null);
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, [clearSession]);

  useEffect(() => {
    const onExpired = () => {
      clearSession();
      toast.error('Your session has expired. Please sign in again.');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [clearSession]);

  const login = useCallback(
    async (email, password) => {
      const session = await authApi.login({ email, password });
      applySession(session);
      return session;
    },
    [applySession],
  );

  const register = useCallback(
    async (payload) => {
      const session = await authApi.register(payload);
      applySession(session);
      return session;
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // The local session should still be cleared if the API is unreachable.
    }
    clearSession();
  }, [clearSession]);

  const updateUser = useCallback((nextUser) => {
    setUser((current) => (current ? { ...current, ...nextUser } : current));
  }, []);

  const updateStore = useCallback((nextStore) => {
    setStore((current) => (current ? { ...current, ...nextStore } : nextStore));
  }, []);

  const value = useMemo(
    () => ({
      user,
      store,
      initializing,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshSession,
      updateUser,
      updateStore,
    }),
    [user, store, initializing, login, register, logout, refreshSession, updateUser, updateStore],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

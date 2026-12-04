import { createContext, useCallback, useEffect, useState } from 'react';
import {
  authApi,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  const refreshUser = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setToken(null);
      setUnreadNotifications(0);
      setLoading(false);
      return null;
    }

    try {
      const data = await authApi.me();
      setUser(data.user);
      setToken(activeToken);
      setUnreadNotifications(data.unreadNotifications || 0);
      return data.user;
    } catch {
      clearStoredToken();
      setUser(null);
      setToken(null);
      setUnreadNotifications(0);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authApi.register(payload);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setUnreadNotifications(0);
  }, []);

  const value = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: Boolean(user && token),
    loading,
    unreadNotifications,
    setUnreadNotifications,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

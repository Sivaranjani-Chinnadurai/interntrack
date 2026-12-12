import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginUser, registerUser } from '../api/authApi';

const AuthContext = createContext(null);

const TOKEN_KEY = 'interntrack_token';
const USER_KEY = 'interntrack_user';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(TOKEN_KEY, nextToken);
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken('');
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setToken('');
      setLoading(false);
    };
    window.addEventListener('interntrack:unauthorized', onUnauthorized);
    return () => window.removeEventListener('interntrack:unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const currentUser = await fetchCurrentUser();
        if (!cancelled) {
          setUser(currentUser);
          setToken(storedToken);
          localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
        }
      } catch {
        if (!cancelled) logout();
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    hydrate();
    return () => { cancelled = true; };
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const result = await loginUser(credentials);
    const nextUser = result.user || result.data?.user;
    const nextToken = result.token || result.data?.token;
    persistSession(nextUser, nextToken);
    return result;
  }, [persistSession]);

  const register = useCallback(async (payload) => {
    const result = await registerUser(payload);
    const nextUser = result.user || result.data?.user;
    const nextToken = result.token || result.data?.token;
    persistSession(nextUser, nextToken);
    return result;
  }, [persistSession]);

  const value = useMemo(() => ({
    user,
    currentUser: user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    logout,
  }), [user, token, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be used within AuthProvider');
  return context;
};

export default AuthContext;

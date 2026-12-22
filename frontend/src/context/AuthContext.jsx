import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, getCurrentSession } from '../api/index.js';
import { SESSION_KEY } from '../api/db.js';
import { clearSession } from '../api/session.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Synchronous read: the first render already knows whether we are logged in,
  // so protected pages never flash the login screen on refresh.
  const [session, setSession] = useState(() => getCurrentSession());
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const expireSession = useCallback((message = 'Your session expired. Please log in again.') => {
    clearSession();
    setSession(null);
    toastRef.current.info(message);
  }, []);

  // Log out automatically when the token's expiry time is reached.
  useEffect(() => {
    if (!session) return undefined;
    const timer = setTimeout(() => expireSession(), Math.max(session.expiresAt - Date.now(), 0));
    return () => clearTimeout(timer);
  }, [session, expireSession]);

  // Keep several tabs in sync: logging out (or in) in one tab updates the rest.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === SESSION_KEY || e.key === null) setSession(getCurrentSession());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await api.auth.login(credentials);
    setSession(getCurrentSession());
    return result;
  }, []);

  const register = useCallback(async (details) => {
    const result = await api.auth.register(details);
    setSession(getCurrentSession());
    return result;
  }, []);

  const logout = useCallback(async () => {
    await api.auth.logout();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session),
      login,
      register,
      logout,
      expireSession,
    }),
    [session, login, register, logout, expireSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

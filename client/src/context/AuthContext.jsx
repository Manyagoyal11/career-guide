import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

/** status is 'loading', 'ready' (user may be null) or 'error' (server unreachable). */
export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null, error: null });

  const loadSession = useCallback(async () => {
    setState({ status: 'loading', user: null, error: null });
    try {
      const { user } = await api('/auth/me');
      setState({ status: 'ready', user, error: null });
    } catch (error) {
      if (error.status === 401) setState({ status: 'ready', user: null, error: null });
      else setState({ status: 'error', user: null, error });
    }
  }, []);

  useEffect(() => {
    loadSession();
    const endSession = () => setState({ status: 'ready', user: null, error: null });
    window.addEventListener('session-ended', endSession);
    return () => window.removeEventListener('session-ended', endSession);
  }, [loadSession]);

  const value = useMemo(() => {
    const enter = (path) => async (body) => {
      const { user } = await api(path, { method: 'POST', body });
      setState({ status: 'ready', user, error: null });
    };
    return {
      ...state,
      retry: loadSession,
      login: enter('/auth/login'),
      register: enter('/auth/register'),
      logout: async () => {
        await api('/auth/logout', { method: 'POST' });
        setState({ status: 'ready', user: null, error: null });
      },
    };
  }, [state, loadSession]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

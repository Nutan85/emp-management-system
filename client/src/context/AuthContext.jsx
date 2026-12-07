import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restore() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const data = await api('/auth/me');
        if (active) setUser(data.user);
      } catch {
        localStorage.removeItem('kp_token');
      } finally {
        if (active) setLoading(false);
      }
    }
    restore();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(email, password, portal) {
        const data = await api('/auth/login', { method: 'POST', body: { email, password, portal } });
        localStorage.setItem('kp_token', data.token);
        setUser(data.user);
        return data.user;
      },
      async signup(payload) {
        const data = await api('/auth/signup', { method: 'POST', body: payload });
        localStorage.setItem('kp_token', data.token);
        setUser(data.user);
        return data.user;
      },
      logout() {
        localStorage.removeItem('kp_token');
        setUser(null);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

/** Remembers who is logged in and shares it with every page. */
export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api('/auth/me').then(setUser).catch(() => setUser(null)).finally(() => setReady(true));
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    login: async (form) => {
      const account = await api('/auth/login', { method: 'POST', body: form });
      setUser(account);
      return account;
    },
    register: async (form) => {
      const account = await api('/auth/register', { method: 'POST', body: form });
      setUser(account);
      return account;
    },
    logout: async () => {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
    },
  }), [user, ready]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const homeFor = (user) => (user?.role === 'admin' ? '/admin' : '/my-complaints');

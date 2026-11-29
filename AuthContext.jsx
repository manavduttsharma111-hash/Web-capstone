import { createContext, useContext, useEffect, useState } from 'react';
import { api, setToken } from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api('/auth/refresh', { method: 'POST' }).then(data => setToken(data.accessToken)).catch(() => {}).finally(() => setReady(true));
  }, []);
  async function login(payload) {
    const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    setToken(data.accessToken); setUser(data.user);
  }
  async function register(payload) {
    const data = await api('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    setToken(data.accessToken); setUser(data.user);
  }
  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); } finally { setToken(null); setUser(null); }
  }
  return <AuthContext.Provider value={{ user, ready, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

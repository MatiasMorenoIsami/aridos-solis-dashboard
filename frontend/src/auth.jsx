import { createContext, useContext, useState } from 'react';
import { api } from './api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('aridos_user') || 'null'); }
    catch { return null; }
  });

  async function login(username, password) {
    const u = await api.post('/auth/login', { username, password });
    sessionStorage.setItem('aridos_user', JSON.stringify(u));
    setUser(u);
    return u;
  }

  function logout() {
    sessionStorage.removeItem('aridos_user');
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ user, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);

export function roleLabel(r) {
  return { admin: 'Administrador', operaciones: 'Operaciones', mantencion: 'Mantención' }[r] || r;
}

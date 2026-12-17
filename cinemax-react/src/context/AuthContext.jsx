import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService, userService, tokenStore, unwrap } from '../services';
import { decodeJwt } from '../utils/normalize';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStore.get());
  const [user, setUser] = useState(null);

  const loadProfile = useCallback(async () => {
    if (!tokenStore.get()) { setUser(null); return; }
    try { const p = await userService.getProfile(); setUser(p?.user || p); }
    catch (e) { if (e.status === 401) { tokenStore.clear(); setToken(null); } }
  }, []);

  useEffect(() => { loadProfile(); }, [token, loadProfile]);

  const login = async (email, password) => {
    const { token: t } = await authService.login(email, password);
    if (!t) throw new Error('Login succeeded but no token was returned by the API.');
    tokenStore.set(t); setToken(t);
  };
  const register = (payload) => authService.register(payload);
  const logout = () => { tokenStore.clear(); setToken(null); setUser(null); };

  const claims = token ? decodeJwt(token) : null;
  const userId = user?.UserID ?? user?.userId ?? user?.id ?? claims?.UserID ?? claims?.userId ?? claims?.id ?? null;

  const value = useMemo(() => ({ token, user, userId, isAuthed: !!token, login, register, logout, reloadProfile: loadProfile }), [token, user, userId]); // eslint-disable-line
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export { unwrap };

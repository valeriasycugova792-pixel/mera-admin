import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { mockGetSession, mockSignIn, mockSignOut } from './mockAuth.js';

// Единственное место, через которое интерфейс узнаёт, кто вошёл.
// Чтобы подключить настоящую авторизацию, достаточно заменить функции из mockAuth.js.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => mockGetSession());

  const signIn = useCallback(async (email, password) => {
    const res = await mockSignIn(email, password);
    if (res.session) setSession(res.session);
    return res;
  }, []);

  const signOut = useCallback(() => {
    mockSignOut();
    setSession(null);
  }, []);

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

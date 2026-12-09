import { createContext, useContext, useEffect, useState } from 'react';
import { authApi, setUnauthorizedHandler } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Session expired mid-use -> back to the login screen
    setUnauthorizedHandler(() => setUser(null));
    // The cookie is httpOnly, so ask the server whether we're logged in
    authApi
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const login = (email, password) =>
    authApi.login(email, password).then(({ user }) => setUser(user));
  const register = (name, email, password) =>
    authApi.register(name, email, password).then(({ user }) => setUser(user));
  const logout = () => authApi.logout().finally(() => setUser(null));

  return (
    <AuthContext.Provider value={{ user, checking, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

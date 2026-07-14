import { createContext, useContext, useMemo, useState } from 'react';
import {
  clearSession,
  getCurrentUser,
  loginUser,
  registerUser
} from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getCurrentUser());

  const value = useMemo(
    () => ({
      user,
      async login(email, password) {
        const result = await loginUser(email, password);
        if (result.ok) setUser(result.user);
        return result;
      },
      async register(name, email, password) {
        const result = await registerUser(name, email, password);
        if (result.ok) setUser(result.user);
        return result;
      },
      logout() {
        clearSession();
        setUser(null);
      }
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

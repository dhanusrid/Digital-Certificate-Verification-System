import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession());

  const login = (email, password, expectedRole = null) => {
    const loggedIn = authService.login(email, password, expectedRole);
    setUser(loggedIn);
    return loggedIn;
  };

  const register = (formData) => {
    const created = authService.register(formData);
    setUser(created);
    return created;
  };

  const updateProfile = (updates) => {
    if (!user) return null;
    const updated = authService.updateProfile(user.id, updates);
    setUser(updated);
    return updated;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, login as loginRequest, logout as logoutRequest, register as registerRequest } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const response = await getCurrentUser();
      setCurrentUser(response.data.user || null);
      return response.data.user || null;
    } catch (error) {
      setCurrentUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (payload) => {
    const response = await loginRequest(payload);
    setCurrentUser(response.data.user || null);
    return response.data;
  };

  const register = async (payload) => {
    const response = await registerRequest(payload);
    setCurrentUser(response.data.user || null);
    return response.data;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      setCurrentUser(null);
    }
  };

  const value = useMemo(() => ({
    currentUser,
    loading,
    authenticated: Boolean(currentUser),
    login,
    register,
    logout,
    refreshUser,
  }), [currentUser, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}

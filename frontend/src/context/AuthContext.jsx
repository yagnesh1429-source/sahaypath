import React, { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('sahaypath_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('sahaypath_token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      apiClient
        .get('/api/auth/me')
        .then((res) => {
          setUser(res.data.user);
          localStorage.setItem('sahaypath_user', JSON.stringify(res.data.user));
        })
        .catch(() => {
          logout();
        });
    }
  }, [token]);

  const setSession = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('sahaypath_token', newToken);
    localStorage.setItem('sahaypath_user', JSON.stringify(newUser));
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/api/auth/login', { email, password });
      setSession(res.data.token, res.data.user);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async () => {
    return login('demo@sahaypath.in', 'Demo@123');
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/api/auth/register', payload);
      setSession(res.data.token, res.data.user);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('sahaypath_token');
    localStorage.removeItem('sahaypath_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        loading,
        login,
        demoLogin,
        register,
        logout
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

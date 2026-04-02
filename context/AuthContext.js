import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '../config';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load token from secure store on app start
  useEffect(() => {
    const loadToken = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync('token');
        const storedUser = await SecureStore.getItemAsync('user');
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {
        console.error('Error loading auth state:', e);
      } finally {
        setLoading(false);
      }
    };
    loadToken();
  }, []);

  /**
   * Save token + user after login/verify
   */
  const login = async (authToken, userData) => {
    await SecureStore.setItemAsync('token', authToken);
    await SecureStore.setItemAsync('user', JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
  };

  /**
   * Clear stored credentials and log out
   */
  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
    setToken(null);
    setUser(null);
  };

  /**
   * Update user info in context + secure store
   */
  const updateUser = async (updatedUser) => {
    const merged = { ...user, ...updatedUser };
    await SecureStore.setItemAsync('user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

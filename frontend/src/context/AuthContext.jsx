import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await axios.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const authenticatedUser = response.data.data?.user || response.data.user;
        setUser(authenticatedUser);
        setIsGuest(Boolean(authenticatedUser?.is_guest));
      } else {
        setIsGuest(false);
      }
    } catch (error) {
      localStorage.removeItem('token');
      setIsGuest(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, rememberMe = false) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { user: authenticatedUser, token } = response.data.data || response.data;

      localStorage.setItem('token', token);
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      }

      setUser(authenticatedUser);
      setIsGuest(Boolean(authenticatedUser?.is_guest));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error?.message || error.response?.data?.message || 'Login failed'
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      const { user: registeredUser, token } = response.data.data || response.data;

      if (token) localStorage.setItem('token', token);
      setUser(registeredUser);
      setIsGuest(false);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error?.message || error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('rememberMe');
    setUser(null);
    setIsGuest(false);
  };

  const guestMode = async () => {
    try {
      const response = await axios.post('/api/auth/guest');
      const { user: guestUser, token } = response.data.data;
      localStorage.setItem('token', token);
      setUser(guestUser);
      setIsGuest(true);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error?.message || 'Could not start guest session'
      };
    }
  };

  const value = {
    user,
    loading,
    isGuest,
    login,
    register,
    logout,
    guestMode,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

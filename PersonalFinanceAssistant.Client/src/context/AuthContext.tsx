import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserInfo } from '../types';
import { authService } from '../services/api';

interface AuthContextType {
  user: UserInfo | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (data: { username: string; password: string }) => Promise<void>;
  register: (data: { username: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function parseJwt(token: string): { username?: string; name?: string; sub?: string } | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<UserInfo | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
      const parsed = parseJwt(savedToken);
      if (parsed) {
        const username = parsed.name || parsed.username || parsed.sub || 'User';
        const userInfo: UserInfo = { username, id: parsed.sub };
        setUser(userInfo);
        localStorage.setItem('user', JSON.stringify(userInfo));
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (data: { username: string; password: string }) => {
    const res = await authService.login(data);
    localStorage.setItem('token', res.token);
    setToken(res.token);

    const parsed = parseJwt(res.token);
    const username = parsed?.name || parsed?.username || data.username;
    const userInfo: UserInfo = { username, id: parsed?.sub };
    setUser(userInfo);
    localStorage.setItem('user', JSON.stringify(userInfo));
  };

  const register = async (data: { username: string; email: string; password: string }) => {
    const res = await authService.register(data);
    if (res.token) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      const parsed = parseJwt(res.token);
      const username = parsed?.name || parsed?.username || data.username;
      const userInfo: UserInfo = { username, email: data.email, id: parsed?.sub };
      setUser(userInfo);
      localStorage.setItem('user', JSON.stringify(userInfo));
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

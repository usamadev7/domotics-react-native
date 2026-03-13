import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { storage } from '../utils/storage';
import { loginHuaweiUser } from '../services/huaweiSmartApi';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (params: { userName: string; userPwd: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_CREDENTIALS_KEY = 'auth_credentials';

// 🔧 DEVELOPMENT: Set to true to bypass authentication
const BYPASS_AUTH = false;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(BYPASS_AUTH);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (BYPASS_AUTH) {
      // Skip auth check in development mode
      setIsLoading(false);
      setIsAuthenticated(true);
      return;
    }
    // Check if user is authenticated on app start
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await storage.getItem(AUTH_TOKEN_KEY);
      const credentials = await storage.getItem(AUTH_CREDENTIALS_KEY);
      const hasValidSession = !!token && !!credentials;
      if (!!token && !credentials) {
        await storage.removeItem(AUTH_TOKEN_KEY);
      }
      setIsAuthenticated(hasValidSession);
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async ({ userName, userPwd }: { userName: string; userPwd: string }) => {
    try {
      await loginHuaweiUser({ userName, userPwd });
      await storage.setItem(AUTH_TOKEN_KEY, `huawei_${userName}`);
      await storage.setItem(
        AUTH_CREDENTIALS_KEY,
        JSON.stringify({
          userName,
          userPwd,
        })
      );
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await storage.removeItem(AUTH_TOKEN_KEY);
      await storage.removeItem(AUTH_CREDENTIALS_KEY);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

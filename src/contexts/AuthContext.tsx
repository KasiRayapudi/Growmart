import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authAPI, LoginData, RegisterData } from '../services/api';

interface AuthError {
  message: string;
  type: 'error' | 'success';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: 'shopkeeper' | 'customer') => Promise<void>;
  signup: (email: string, password: string, name: string, role: 'shopkeeper' | 'customer') => Promise<void>;
  logout: () => void;
  loading: boolean;
  authMessage: AuthError | null;
  clearAuthMessage: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authMessage, setAuthMessage] = useState<AuthError | null>(null);

  useEffect(() => {
    // Check for stored user session and validate token
    const checkAuth = async () => {
      const token = localStorage.getItem('growmart_token');
      const storedUser = localStorage.getItem('growmart_user');
      
      if (token && storedUser) {
        try {
          // Validate token with backend
          const profileData = await authAPI.getProfile();
          setUser(profileData.user);
        } catch (error) {
          // Token is invalid, clear storage
          localStorage.removeItem('growmart_token');
          localStorage.removeItem('growmart_user');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const clearAuthMessage = () => {
    setAuthMessage(null);
  };

  const login = async (email: string, password: string, role: 'shopkeeper' | 'customer') => {
    setLoading(true);
    setAuthMessage(null);
    
    try {
      const loginData: LoginData = { email, password, role };
      const response = await authAPI.login(loginData);
      
      // Store token and user data
      localStorage.setItem('growmart_token', response.token);
      localStorage.setItem('growmart_user', JSON.stringify(response.user));
      
      setUser(response.user);
      
      setAuthMessage({
        message: `Welcome back, ${response.user.name}! Login successful.`,
        type: 'success'
      });
      
      // Clear success message after 3 seconds
      setTimeout(() => setAuthMessage(null), 3000);
      
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      setAuthMessage({
        message: errorMessage,
        type: 'error'
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string, role: 'shopkeeper' | 'customer') => {
    setLoading(true);
    setAuthMessage(null);
    
    try {
      const registerData: RegisterData = { email, password, name, role };
      await authAPI.register(registerData);
      
      setAuthMessage({
        message: 'Account created successfully! You can now sign in.',
        type: 'success'
      });
      
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Signup failed. Please try again.';
      setAuthMessage({
        message: errorMessage,
        type: 'error'
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setAuthMessage(null);
    localStorage.removeItem('growmart_token');
    localStorage.removeItem('growmart_user');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      signup, 
      logout, 
      loading, 
      authMessage, 
      clearAuthMessage 
    }}>
      {children}
    </AuthContext.Provider>
  );
};
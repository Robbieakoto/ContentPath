import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'contentpath_users';
const SESSION_STORAGE_KEY = 'contentpath_session';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for active session on mount
    const session = localStorage.getItem(SESSION_STORAGE_KEY);
    if (session) {
      try {
        setUser(JSON.parse(session));
      } catch (e) {
        console.error("Invalid session data");
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        const usersRaw = localStorage.getItem(USERS_STORAGE_KEY);
        const users = usersRaw ? JSON.parse(usersRaw) : [];
        
        // Simple mock auth check (In reality, use hashed passwords)
        const foundUser = users.find((u: any) => u.email === email && u.password === password);
        
        if (foundUser) {
          const { password, ...safeUser } = foundUser;
          setUser(safeUser);
          localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
          resolve();
        } else {
          reject(new Error("Invalid email or password"));
        }
      }, 800); // Simulate network delay
    });
  };

  const signup = async (name: string, email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        const usersRaw = localStorage.getItem(USERS_STORAGE_KEY);
        const users = usersRaw ? JSON.parse(usersRaw) : [];
        
        if (users.find((u: any) => u.email === email)) {
          reject(new Error("This email is already registered. Please sign in instead."));
          return;
        }

        const newUser = {
          id: crypto.randomUUID(),
          name,
          email,
          password // In a real app, never store plain text passwords
        };

        users.push(newUser);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        
        // Removed auto-login logic to enforce login after signup
        resolve();
      }, 800);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  };

  const forgotPassword = async (email: string): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setTimeout(() => {
        const usersRaw = localStorage.getItem(USERS_STORAGE_KEY);
        const users = usersRaw ? JSON.parse(usersRaw) : [];
        const exists = users.some((u: any) => u.email === email);
        // We resolve true regardless to prevent email enumeration, or true if exists for this mock
        resolve(exists);
      }, 800);
    });
  };

  const resetPassword = async (email: string, code: string, newPassword: string): Promise<void> => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
         if (code !== '123456') {
             reject(new Error("Invalid verification code"));
             return;
         }

         const usersRaw = localStorage.getItem(USERS_STORAGE_KEY);
         let users = usersRaw ? JSON.parse(usersRaw) : [];
         
         const userIndex = users.findIndex((u: any) => u.email === email);
         if (userIndex === -1) {
             reject(new Error("User not found"));
             return;
         }

         users[userIndex].password = newPassword;
         localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
         resolve();
      }, 800);
    });
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, forgotPassword, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { AUTH_COOKIES } from '@/core/constants';
import { User } from '@/features/auth/data/models/auth.model';
import { normalizeRole } from '@/features/auth/data/models/auth.model';
import { getCurrentUserUseCase } from '@/features/auth/domain/usecases/auth.usecases';

export type { User };

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function normalizeUser(user: User): User {
  return { ...user, role: normalizeRole(user.role) };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get(AUTH_COOKIES.accessToken);
    if (!token) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const me = await getCurrentUserUseCase();
        if (!cancelled && me) {
          setUserState(normalizeUser(me));
        }
      } catch {
        if (!cancelled) {
          Cookies.remove(AUTH_COOKIES.accessToken);
          Cookies.remove(AUTH_COOKIES.refreshToken);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const setUser = useCallback((userData: User | null) => {
    setUserState(userData ? normalizeUser(userData) : null);
  }, []);

  const login = useCallback((userData: User) => {
    setUserState(normalizeUser(userData));
  }, []);

  const logout = useCallback(() => {
    Cookies.remove(AUTH_COOKIES.accessToken);
    Cookies.remove(AUTH_COOKIES.refreshToken);
    setUserState(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        setUser,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export type { AuthContextType };

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User, UserProfile } from '@meridian/shared';
import { apiFetch } from '../lib/api.js';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  unreadNotifications: number;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<{ emailVerificationToken?: string }>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  updateProfile: (patch: Record<string, unknown>) => Promise<void>;
  setUnreadNotifications: React.Dispatch<React.SetStateAction<number>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const applyThemeAndAccessibility = useCallback((prof: UserProfile | null) => {
    const root = document.documentElement;
    const theme = prof?.theme || (localStorage.getItem('meridian_theme') as 'dark' | 'light') || 'dark';
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    localStorage.setItem('meridian_theme', theme);

    const size = prof?.textSize || 'md';
    root.classList.remove('text-sm', 'text-md', 'text-lg');
    root.classList.add(`text-${size}`);
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiFetch<{
        user: User;
        profile: UserProfile;
        unreadNotifications: number;
      }>('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      setUnreadNotifications(data.unreadNotifications);
      applyThemeAndAccessibility(data.profile);
    } catch {
      setUser(null);
      setProfile(null);
      applyThemeAndAccessibility(null);
    } finally {
      setLoading(false);
    }
  }, [applyThemeAndAccessibility]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const login = async (email: string, password: string) => {
    const data = await apiFetch<{ token: string; user: User; profile: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('meridian_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    applyThemeAndAccessibility(data.profile);
    void refreshMe();
  };

  const register = async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => {
    const data = await apiFetch<{
      token: string;
      emailVerificationToken?: string;
      user: User;
      profile: UserProfile;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    localStorage.setItem('meridian_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    applyThemeAndAccessibility(data.profile);
    return { emailVerificationToken: data.emailVerificationToken };
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    localStorage.removeItem('meridian_token');
    setUser(null);
    setProfile(null);
    setUnreadNotifications(0);
  };

  const updateProfile = async (patch: Record<string, unknown>) => {
    const data = await apiFetch<{ user: User; profile: UserProfile }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setUser(data.user);
    setProfile(data.profile);
    applyThemeAndAccessibility(data.profile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        unreadNotifications,
        loading,
        login,
        register,
        logout,
        refreshMe,
        updateProfile,
        setUnreadNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
}

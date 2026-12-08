import { useState } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import type { AuthUser } from '@/types/awards.types';
import { formatAuthError, signInAdmin } from '../services/auth.service';

interface UseAdminAuthReturn {
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<AuthUser | null>;
  clearError: () => void;
}

export function useAdminAuth(): UseAdminAuthReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setUser = useAuthStore((s) => s.setUser);

  const login = async (username: string, password: string): Promise<AuthUser | null> => {
    setError(null);
    setIsLoading(true);
    try {
      const adminUser = await signInAdmin(username, password);
      setUser(adminUser);
      return adminUser;
    } catch (err: unknown) {
      setError(formatAuthError(err));
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    error,
    login,
    clearError: () => {
      setError(null);
    },
  };
}

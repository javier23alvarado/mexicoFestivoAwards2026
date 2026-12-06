import { useState } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import type { AuthUser } from '@/types/awards.types';
import { formatFirebaseAuthError, signInAdmin } from '../services/auth.service';

interface UseAdminAuthReturn {
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<AuthUser | null>;
  clearError: () => void;
}

export function useAdminAuth(): UseAdminAuthReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setUser = useAuthStore((s) => s.setUser);

  const login = async (email: string, password: string): Promise<AuthUser | null> => {
    setError(null);
    setIsLoading(true);
    try {
      const adminUser = await signInAdmin(email, password);
      setUser(adminUser);
      return adminUser;
    } catch (err: unknown) {
      setError(formatFirebaseAuthError(err));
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

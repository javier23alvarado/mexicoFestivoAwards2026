import { useEffect } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { getStoredAdminSession } from '../services/auth.service';

/**
 * Hydrates the admin session on app startup without blocking public voting.
 */
export function useAuthListener(): void {
  const setUser = useAuthStore((s) => s.setUser);
  const setInitialized = useAuthStore((s) => s.setInitialized);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    const storedAdmin = getStoredAdminSession();
    setUser(storedAdmin);
    setLoading(false);
    setInitialized(true);
  }, [setInitialized, setLoading, setUser]);
}

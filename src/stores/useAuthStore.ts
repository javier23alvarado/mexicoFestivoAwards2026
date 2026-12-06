import { create } from 'zustand';
import type { AuthUser } from '@/types/awards.types';

interface AuthState {
  user: AuthUser | null;
  isInitialized: boolean;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  setInitialized: (initialized: boolean) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isInitialized: false,
  isLoading: true,
  setUser: (user) => {
    set({ user });
  },
  setInitialized: (isInitialized) => {
    set({ isInitialized });
  },
  setLoading: (isLoading) => {
    set({ isLoading });
  },
  reset: () => {
    set({ user: null, isLoading: false, isInitialized: true });
  },
}));

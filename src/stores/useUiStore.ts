import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'info' | 'gold';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface UiState {
  activeVotingCategoryId: string | null;
  isAuthModalOpen: boolean;
  isRealtimeConnected: boolean;
  toasts: ToastItem[];
  openVotingModal: (categoryId: string) => void;
  closeVotingModal: () => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  setRealtimeConnected: (connected: boolean) => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeVotingCategoryId: null,
  isAuthModalOpen: false,
  isRealtimeConnected: false,
  toasts: [],
  openVotingModal: (categoryId) => {
    set({ activeVotingCategoryId: categoryId });
  },
  closeVotingModal: () => {
    set({ activeVotingCategoryId: null });
  },
  openAuthModal: () => {
    set({ isAuthModalOpen: true });
  },
  closeAuthModal: () => {
    set({ isAuthModalOpen: false });
  },
  setRealtimeConnected: (isRealtimeConnected) => {
    set({ isRealtimeConnected });
  },
  addToast: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));

    window.setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((item) => item.id !== id),
      }));
    }, 4500);
  },
  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((item) => item.id !== id),
    }));
  },
}));

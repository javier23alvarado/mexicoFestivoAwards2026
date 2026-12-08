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
  previewCategoryId: string | null;
  isRealtimeConnected: boolean;
  toasts: ToastItem[];
  openVotingModal: (categoryId: string) => void;
  closeVotingModal: () => void;
  openPreviewModal: (categoryId: string) => void;
  closePreviewModal: () => void;
  setRealtimeConnected: (connected: boolean) => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeVotingCategoryId: null,
  previewCategoryId: null,
  isRealtimeConnected: false,
  toasts: [],
  openVotingModal: (categoryId) => {
    set({ activeVotingCategoryId: categoryId, previewCategoryId: null });
  },
  closeVotingModal: () => {
    set({ activeVotingCategoryId: null });
  },
  openPreviewModal: (categoryId) => {
    set({ previewCategoryId: categoryId });
  },
  closePreviewModal: () => {
    set({ previewCategoryId: null });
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

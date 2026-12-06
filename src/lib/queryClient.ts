import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity, // Real-time onSnapshot listeners keep caches fresh
      gcTime: 1000 * 60 * 30,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const queryKeys = {
  categories: ['categories'] as const,
  nominees: ['nominees'] as const,
  nomineesByCategory: (categoryId: string) => ['nominees', categoryId] as const,
  userVotes: (uid: string | null) => ['votes', 'user', uid ?? 'anonymous'] as const,
  allVotes: ['votes', 'admin', 'all'] as const,
  winners: ['winners'] as const,
} as const;

import { useEffect, useState } from 'react';
import { onSnapshot, orderBy, query } from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesCollection, isFirebaseConfigured } from '@/lib/firebase';
import { queryKeys } from '@/lib/queryClient';
import { useUiStore } from '@/stores/useUiStore';
import type { Category } from '@/types/awards.types';

const EMPTY_CATEGORIES: Category[] = [];

/**
 * Combines TanStack Query cache with a live Firestore `onSnapshot` subscription
 * for all Award Categories ordered by tree slot position (1..10).
 */
export function useRealtimeCategories() {
  const queryClient = useQueryClient();
  const setRealtimeConnected = useUiStore((s) => s.setRealtimeConnected);
  const [isHydrated, setIsHydrated] = useState(!isFirebaseConfigured);
  const [snapshotError, setSnapshotError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setRealtimeConnected(false);
      return;
    }

    const q = query(categoriesCollection(), orderBy('position', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const categories: Category[] = snapshot.docs.map((docSnap) => docSnap.data());
        queryClient.setQueryData<Category[]>(queryKeys.categories, categories);
        setRealtimeConnected(!snapshot.metadata.fromCache || snapshot.docs.length >= 0);
        setSnapshotError(null);
        setIsHydrated(true);
      },
      (err) => {
        setRealtimeConnected(false);
        setSnapshotError(err);
        setIsHydrated(true);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [queryClient, setRealtimeConnected]);

  const queryResult = useQuery<Category[]>({
    queryKey: queryKeys.categories,
    queryFn: () => queryClient.getQueryData<Category[]>(queryKeys.categories) ?? EMPTY_CATEGORIES,
    initialData: () =>
      queryClient.getQueryData<Category[]>(queryKeys.categories) ?? EMPTY_CATEGORIES,
    enabled: false,
  });

  return {
    categories: queryResult.data,
    isLoading: !isHydrated,
    error: snapshotError,
  };
}

import { useEffect, useMemo, useState } from 'react';
import { onSnapshot, orderBy, query } from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isFirebaseConfigured, nomineesCollection } from '@/lib/firebase';
import { queryKeys } from '@/lib/queryClient';
import type { Nominee } from '@/types/awards.types';

const EMPTY_NOMINEES: Nominee[] = [];

/**
 * Real-time subscription to all nominees synced into TanStack Query cache.
 */
export function useRealtimeNominees() {
  const queryClient = useQueryClient();
  const [isHydrated, setIsHydrated] = useState(!isFirebaseConfigured);
  const [snapshotError, setSnapshotError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const q = query(nomineesCollection(), orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nominees: Nominee[] = snapshot.docs.map((docSnap) => docSnap.data());
        queryClient.setQueryData<Nominee[]>(queryKeys.nominees, nominees);
        setSnapshotError(null);
        setIsHydrated(true);
      },
      (err) => {
        setSnapshotError(err);
        setIsHydrated(true);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [queryClient]);

  const queryResult = useQuery<Nominee[]>({
    queryKey: queryKeys.nominees,
    queryFn: () => queryClient.getQueryData<Nominee[]>(queryKeys.nominees) ?? EMPTY_NOMINEES,
    initialData: () => queryClient.getQueryData<Nominee[]>(queryKeys.nominees) ?? EMPTY_NOMINEES,
    enabled: false,
  });

  const nominees = queryResult.data;

  const nomineesByCategory = useMemo(() => {
    const map = new Map<string, Nominee[]>();
    for (const nominee of nominees) {
      const list = map.get(nominee.categoryId);
      if (list) {
        list.push(nominee);
      } else {
        map.set(nominee.categoryId, [nominee]);
      }
    }
    return map;
  }, [nominees]);

  return {
    nominees,
    nomineesByCategory,
    isLoading: !isHydrated,
    error: snapshotError,
  };
}

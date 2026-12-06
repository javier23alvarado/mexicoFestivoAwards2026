import { useEffect, useMemo } from 'react';
import { onSnapshot, query, where } from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isFirebaseConfigured, votesCollection } from '@/lib/firebase';
import { queryKeys } from '@/lib/queryClient';
import { useAuthStore } from '@/stores/useAuthStore';
import type { Vote } from '@/types/awards.types';

/**
 * Real-time subscription to the currently authenticated user's own votes,
 * enabling immediate "Voto confirmado" palm-500 badges across the Christmas tree.
 */
export function useUserVotes() {
  const queryClient = useQueryClient();
  const uid = useAuthStore((s) => s.user?.uid ?? null);

  useEffect(() => {
    if (!isFirebaseConfigured || !uid) {
      queryClient.setQueryData<Vote[]>(queryKeys.userVotes(uid), []);
      return;
    }

    const q = query(votesCollection(), where('voterUid', '==', uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const votes: Vote[] = snapshot.docs.map((docSnap) => docSnap.data());
        queryClient.setQueryData<Vote[]>(queryKeys.userVotes(uid), votes);
      },
      () => {
        queryClient.setQueryData<Vote[]>(queryKeys.userVotes(uid), []);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [queryClient, uid]);

  const queryResult = useQuery<Vote[]>({
    queryKey: queryKeys.userVotes(uid),
    queryFn: () => queryClient.getQueryData<Vote[]>(queryKeys.userVotes(uid)) ?? [],
    initialData: () => queryClient.getQueryData<Vote[]>(queryKeys.userVotes(uid)) ?? [],
    enabled: false,
  });

  const userVotes = queryResult.data;

  const votesByCategoryId = useMemo(
    () => new Map<string, Vote>(userVotes.map((vote) => [vote.categoryId, vote])),
    [userVotes]
  );

  return {
    userVotes,
    votesByCategoryId,
  };
}

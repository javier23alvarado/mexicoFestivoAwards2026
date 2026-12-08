import { useEffect, useMemo } from 'react';
import { onSnapshot, query, where } from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isFirebaseConfigured, votesCollection } from '@/lib/firebase';
import { queryKeys } from '@/lib/queryClient';
import { getOrCreateVoterId } from '@/lib/utils';
import type { Vote } from '@/types/awards.types';

const EMPTY_VOTES: Vote[] = [];

/**
 * Real-time subscription to the current visitor's own votes (identified via persistent device voterId),
 * enabling immediate "Voto confirmado" palm-500 badges without requiring any login.
 */
export function useUserVotes() {
  const queryClient = useQueryClient();
  const voterId = useMemo(() => getOrCreateVoterId(), []);

  useEffect(() => {
    if (!isFirebaseConfigured || !voterId) return;

    const q = query(votesCollection(), where('voterId', '==', voterId));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const votes: Vote[] = snapshot.docs.map((docSnap) => docSnap.data());
        queryClient.setQueryData<Vote[]>(queryKeys.userVotes(voterId), votes);
      },
      () => {
        queryClient.setQueryData<Vote[]>(queryKeys.userVotes(voterId), EMPTY_VOTES);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [queryClient, voterId]);

  const queryResult = useQuery<Vote[]>({
    queryKey: queryKeys.userVotes(voterId),
    queryFn: () => queryClient.getQueryData<Vote[]>(queryKeys.userVotes(voterId)) ?? EMPTY_VOTES,
    initialData: () =>
      queryClient.getQueryData<Vote[]>(queryKeys.userVotes(voterId)) ?? EMPTY_VOTES,
    enabled: false,
  });

  const userVotes = queryResult.data;

  const votesByCategoryId = useMemo(
    () => new Map<string, Vote>(userVotes.map((vote) => [vote.categoryId, vote])),
    [userVotes]
  );

  return {
    voterId,
    userVotes,
    votesByCategoryId,
  };
}

import { useEffect, useMemo, useState } from 'react';
import { onSnapshot, orderBy, query } from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isFirebaseConfigured, votesCollection } from '@/lib/firebase';
import { queryKeys } from '@/lib/queryClient';
import type { Category, CategoryAnalytics, Nominee, NomineeTally, Vote } from '@/types/awards.types';

const EMPTY_VOTES: Vote[] = [];

/**
 * Admin-only real-time listener over all cast votes synced to TanStack Query.
 * Computes live tallies, percentages, leaders, and technical tie detection per category.
 */
export function useRealtimeVotes(
  categories: Category[],
  nomineesByCategory: Map<string, Nominee[]>,
  enabled = true
) {
  const queryClient = useQueryClient();
  const [isHydrated, setIsHydrated] = useState(!isFirebaseConfigured || !enabled);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !enabled) return;

    const q = query(votesCollection(), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const votes: Vote[] = snapshot.docs.map((docSnap) => docSnap.data());
        queryClient.setQueryData<Vote[]>(queryKeys.allVotes, votes);
        setError(null);
        setIsHydrated(true);
      },
      (err) => {
        setError(err);
        setIsHydrated(true);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [enabled, queryClient]);

  const queryResult = useQuery<Vote[]>({
    queryKey: queryKeys.allVotes,
    queryFn: () => queryClient.getQueryData<Vote[]>(queryKeys.allVotes) ?? EMPTY_VOTES,
    initialData: () => queryClient.getQueryData<Vote[]>(queryKeys.allVotes) ?? EMPTY_VOTES,
    enabled: false,
  });

  const votes = queryResult.data;

  const analyticsByCategory = useMemo(() => {
    const votesCountByCategory = new Map<string, number>();
    const votesCountByNominee = new Map<string, number>();

    for (const vote of votes) {
      votesCountByCategory.set(
        vote.categoryId,
        (votesCountByCategory.get(vote.categoryId) ?? 0) + 1
      );
      votesCountByNominee.set(
        vote.nomineeId,
        (votesCountByNominee.get(vote.nomineeId) ?? 0) + 1
      );
    }

    const resultMap = new Map<string, CategoryAnalytics>();

    for (const category of categories) {
      const catNominees = nomineesByCategory.get(category.id) ?? [];
      const totalVotes = votesCountByCategory.get(category.id) ?? 0;

      const tallies: NomineeTally[] = catNominees
        .map((nominee) => {
          const count = votesCountByNominee.get(nominee.id) ?? 0;
          const percentage = totalVotes > 0 ? Math.round((count / totalVotes) * 1000) / 10 : 0;
          return { nominee, votes: count, percentage };
        })
        .sort((a, b) => b.votes - a.votes || a.nominee.name.localeCompare(b.nominee.name));

      const maxVotes = tallies[0]?.votes ?? 0;
      const leaders = tallies.filter((t) => t.votes === maxVotes);
      const hasTie = tallies.length > 1 && leaders.length > 1;

      resultMap.set(category.id, {
        category,
        totalVotes,
        tallies,
        leaders,
        hasTie,
      });
    }

    return resultMap;
  }, [categories, nomineesByCategory, votes]);

  const uniqueVotersCount = useMemo(() => {
    const uids = new Set<string>();
    for (const vote of votes) {
      uids.add(vote.voterUid);
    }
    return uids.size;
  }, [votes]);

  return {
    votes,
    totalVotes: votes.length,
    uniqueVotersCount,
    analyticsByCategory,
    isLoading: !isHydrated,
    error,
  };
}

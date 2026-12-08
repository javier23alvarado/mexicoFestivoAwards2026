import { useEffect, useMemo, useState } from 'react';
import { onSnapshot, orderBy, query } from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isFirebaseConfigured, votesCollection } from '@/lib/firebase';
import { queryKeys } from '@/lib/queryClient';
import type { Category, CategoryAnalytics, Nominee, NomineeTally, Vote } from '@/types/awards.types';

const EMPTY_VOTES: Vote[] = [];

/**
 * Admin-only real-time listener over all cast votes synced to TanStack Query.
 * Aggregates BOTH registered nominees AND custom free-text responses per category.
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
    const votesByCategory = new Map<string, Vote[]>();

    for (const vote of votes) {
      const list = votesByCategory.get(vote.categoryId);
      if (list) {
        list.push(vote);
      } else {
        votesByCategory.set(vote.categoryId, [vote]);
      }
    }

    const resultMap = new Map<string, CategoryAnalytics>();

    for (const category of categories) {
      const catNominees = nomineesByCategory.get(category.id) ?? [];
      const catVotes = votesByCategory.get(category.id) ?? [];
      const totalVotes = catVotes.length;

      const nomineeVotesMap = new Map<string, number>();
      const customVotesMap = new Map<string, { displayName: string; count: number }>();

      for (const vote of catVotes) {
        if (vote.customNomineeName && vote.nomineeId.startsWith('custom:')) {
          const existing = customVotesMap.get(vote.nomineeId);
          if (existing) {
            existing.count += 1;
          } else {
            customVotesMap.set(vote.nomineeId, {
              displayName: vote.customNomineeName,
              count: 1,
            });
          }
        } else {
          nomineeVotesMap.set(vote.nomineeId, (nomineeVotesMap.get(vote.nomineeId) ?? 0) + 1);
        }
      }

      const registeredTallies: NomineeTally[] = catNominees.map((nominee) => {
        const count = nomineeVotesMap.get(nominee.id) ?? 0;
        const percentage = totalVotes > 0 ? Math.round((count / totalVotes) * 1000) / 10 : 0;
        return {
          id: nominee.id,
          name: nominee.name,
          subtitle: nominee.subtitle,
          photoUrl: nominee.photoUrl || null,
          isCustomEntry: false,
          votes: count,
          percentage,
        };
      });

      const customTallies: NomineeTally[] = Array.from(customVotesMap.entries()).map(
        ([customId, entry]) => {
          const percentage =
            totalVotes > 0 ? Math.round((entry.count / totalVotes) * 1000) / 10 : 0;
          return {
            id: customId,
            name: entry.displayName,
            subtitle: 'Propuesta escrita por votantes',
            photoUrl: null,
            isCustomEntry: true,
            votes: entry.count,
            percentage,
          };
        }
      );

      const tallies = [...registeredTallies, ...customTallies].sort(
        (a, b) => b.votes - a.votes || a.name.localeCompare(b.name)
      );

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
    const ids = new Set<string>();
    for (const vote of votes) {
      if (vote.voterId) ids.add(vote.voterId);
    }
    return ids.size;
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

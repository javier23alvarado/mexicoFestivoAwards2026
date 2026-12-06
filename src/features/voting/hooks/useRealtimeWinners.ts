import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { fireGalaConfetti } from '@/lib/confetti';
import { useUiStore } from '@/stores/useUiStore';
import type { Category, Nominee, WinnerDisplay } from '@/types/awards.types';

interface UseRealtimeWinnersParams {
  categories: Category[];
  nominees: Nominee[];
  isReady: boolean;
  celebrateReveals?: boolean;
}

/**
 * Synchronizes revealed category winners into TanStack Query cache and fires
 * golden confetti + celebratory toast whenever an Admin reveals a new winner live.
 */
export function useRealtimeWinners({
  categories,
  nominees,
  isReady,
  celebrateReveals = true,
}: UseRealtimeWinnersParams) {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);
  const previousRevealedIdsRef = useRef<Set<string> | null>(null);
  const [latestRevealedCategoryId, setLatestRevealedCategoryId] = useState<string | null>(null);

  const winners = useMemo<WinnerDisplay[]>(() => {
    const nomineeById = new Map<string, Nominee>(nominees.map((n) => [n.id, n]));
    const list: WinnerDisplay[] = [];

    for (const category of categories) {
      if (!category.isRevealed || !category.winnerId) continue;
      const winner = nomineeById.get(category.winnerId);
      if (!winner) continue;

      list.push({
        category,
        winner,
        percentage: category.winnerPercentage ?? 0,
        voteCount: category.winnerVoteCount ?? 0,
        totalVotes: category.totalVotes ?? 0,
      });
    }

    return list;
  }, [categories, nominees]);

  const winnersByCategoryId = useMemo(
    () => new Map<string, WinnerDisplay>(winners.map((item) => [item.category.id, item])),
    [winners]
  );

  // Sync derived winners to TanStack Query cache
  useEffect(() => {
    queryClient.setQueryData<WinnerDisplay[]>(queryKeys.winners, winners);
  }, [queryClient, winners]);

  // Detect live reveal transitions after initial snapshot hydration
  useEffect(() => {
    if (!isReady) return;

    const currentIds = new Set(winners.map((w) => w.category.id));

    if (previousRevealedIdsRef.current === null) {
      previousRevealedIdsRef.current = currentIds;
      return;
    }

    const newlyRevealed = winners.filter(
      (item) => !previousRevealedIdsRef.current?.has(item.category.id)
    );

    previousRevealedIdsRef.current = currentIds;

    const firstNew = newlyRevealed[0];
    if (firstNew && celebrateReveals) {
      setLatestRevealedCategoryId(firstNew.category.id);
      fireGalaConfetti();
      addToast({
        title: `¡Ganador revelado en ${firstNew.category.name}!`,
        description: `${firstNew.winner.name} se corona con el ${Math.round(firstNew.percentage)}% de los votos.`,
        variant: 'gold',
      });
    }
  }, [addToast, celebrateReveals, isReady, winners]);

  useQuery<WinnerDisplay[]>({
    queryKey: queryKeys.winners,
    queryFn: () => queryClient.getQueryData<WinnerDisplay[]>(queryKeys.winners) ?? [],
    initialData: winners,
    enabled: false,
  });

  return {
    winners,
    winnersByCategoryId,
    latestRevealedCategoryId,
  };
}

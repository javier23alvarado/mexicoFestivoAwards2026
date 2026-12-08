import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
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
 * Derives revealed winners from real-time Firestore caches (supporting both registered nominees
 * and custom text winners with optional photo), syncs them to TanStack Query without loops,
 * and triggers golden confetti whenever an Admin reveals a new winner live.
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
  const lastSyncedSignatureRef = useRef<string>('');
  const [latestRevealedCategoryId, setLatestRevealedCategoryId] = useState<string | null>(null);

  const winners = useMemo<WinnerDisplay[]>(() => {
    const nomineeById = new Map<string, Nominee>(nominees.map((n) => [n.id, n]));
    const list: WinnerDisplay[] = [];

    for (const category of categories) {
      if (!category.isRevealed || !category.winnerId) continue;
      const matchedNominee = nomineeById.get(category.winnerId);
      const resolvedName = matchedNominee?.name ?? category.winnerName;
      if (!resolvedName) continue;

      list.push({
        category,
        winnerId: category.winnerId,
        winnerName: resolvedName,
        winnerSubtitle: matchedNominee?.subtitle ?? '',
        winnerPhotoUrl:
          (matchedNominee?.photoUrl && matchedNominee.photoUrl.length > 0
            ? matchedNominee.photoUrl
            : null) ?? category.winnerPhotoUrl,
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

  const winnersSignature = useMemo(
    () =>
      winners
        .map(
          (item) => `${item.category.id}:${item.winnerId}:${item.percentage}:${item.voteCount}`
        )
        .join('|'),
    [winners]
  );

  useEffect(() => {
    if (lastSyncedSignatureRef.current === winnersSignature) return;
    lastSyncedSignatureRef.current = winnersSignature;
    queryClient.setQueryData<WinnerDisplay[]>(queryKeys.winners, winners);
  }, [queryClient, winners, winnersSignature]);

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
        description: `${firstNew.winnerName} se corona con el ${Math.round(firstNew.percentage)}% de los votos.`,
        variant: 'gold',
      });
    }
  }, [addToast, celebrateReveals, isReady, winners]);

  return {
    winners,
    winnersByCategoryId,
    latestRevealedCategoryId,
  };
}

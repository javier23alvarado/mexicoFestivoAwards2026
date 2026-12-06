import { useMutation } from '@tanstack/react-query';
import { useUiStore } from '@/stores/useUiStore';
import { castVoteTransactional, type CastVotePayload } from '../services/voting.service';
import type { Vote } from '@/types/awards.types';

export function useCastVote() {
  const addToast = useUiStore((s) => s.addToast);

  return useMutation<Vote, Error, CastVotePayload>({
    mutationFn: castVoteTransactional,
    onSuccess: () => {
      addToast({
        title: '¡Voto confirmado!',
        description: 'Tu elección quedó registrada de forma segura y única.',
        variant: 'success',
      });
    },
    onError: (error) => {
      addToast({
        title: 'No pudimos registrar tu voto',
        description: error.message,
        variant: 'error',
      });
    },
  });
}

import { useMutation } from '@tanstack/react-query';
import { useUiStore } from '@/stores/useUiStore';
import { createNominee, deleteNominee, type CreateNomineeInput } from '../services/admin.service';
import type { Nominee } from '@/types/awards.types';

export function useNomineeMutations() {
  const addToast = useUiStore((s) => s.addToast);

  const createMutation = useMutation({
    mutationFn: (input: CreateNomineeInput) => createNominee(input),
    onSuccess: () => {
      addToast({
        title: 'Nominado agregado',
        description: 'La foto fue optimizada, subida y publicada en tiempo real.',
        variant: 'success',
      });
    },
    onError: (err) => {
      addToast({
        title: 'Error al registrar nominado',
        description: err.message,
        variant: 'error',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (nominee: Nominee) => deleteNominee(nominee),
    onSuccess: () => {
      addToast({
        title: 'Nominado eliminado',
        description: 'El nominado y su imagen fueron removidos.',
        variant: 'info',
      });
    },
    onError: (err) => {
      addToast({
        title: 'Error al eliminar nominado',
        description: err.message,
        variant: 'error',
      });
    },
  });

  return {
    createNominee: createMutation,
    deleteNominee: deleteMutation,
  };
}

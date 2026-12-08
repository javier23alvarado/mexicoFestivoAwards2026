import { useMutation } from '@tanstack/react-query';
import { useUiStore } from '@/stores/useUiStore';
import {
  createCategory,
  deleteCategoryWithNominees,
  revealCategoryWinner,
  syncOfficialCategories,
  toggleCategoryOpen,
  updateCategory,
  type CreateCategoryInput,
  type RevealWinnerInput,
  type UpdateCategoryInput,
} from '../services/admin.service';
import type { Category } from '@/types/awards.types';

export function useCategoryMutations() {
  const addToast = useUiStore((s) => s.addToast);

  const createMutation = useMutation({
    mutationFn: (input: CreateCategoryInput) => createCategory(input),
    onSuccess: () => {
      addToast({
        title: 'Categoría creada',
        description: 'La esfera ya aparece en el Árbol de Navidad en tiempo real.',
        variant: 'success',
      });
    },
    onError: (err) => {
      addToast({
        title: 'Error al crear categoría',
        description: err.message,
        variant: 'error',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (input: UpdateCategoryInput) => updateCategory(input),
    onSuccess: () => {
      addToast({
        title: 'Categoría actualizada',
        description: 'Los cambios se reflejaron inmediatamente.',
        variant: 'success',
      });
    },
    onError: (err) => {
      addToast({
        title: 'Error al actualizar categoría',
        description: err.message,
        variant: 'error',
      });
    },
  });

  const toggleOpenMutation = useMutation({
    mutationFn: ({ categoryId, isOpen }: { categoryId: string; isOpen: boolean }) =>
      toggleCategoryOpen(categoryId, isOpen),
    onSuccess: (_data, variables) => {
      addToast({
        title: variables.isOpen ? 'Votación abierta' : 'Votación pausada',
        description: variables.isOpen
          ? 'Los invitados pueden emitir votos en esta categoría.'
          : 'No se aceptarán nuevos votos hasta reabrir.',
        variant: 'info',
      });
    },
    onError: (err) => {
      addToast({
        title: 'No se pudo cambiar el estado',
        description: err.message,
        variant: 'error',
      });
    },
  });

  const revealMutation = useMutation({
    mutationFn: (input: RevealWinnerInput) => revealCategoryWinner(input),
    onSuccess: () => {
      addToast({
        title: '¡Ganador liberado en vivo!',
        description: 'Todos los usuarios están viendo la revelación en tiempo real.',
        variant: 'gold',
      });
    },
    onError: (err) => {
      addToast({
        title: 'Error al liberar ganador',
        description: err.message,
        variant: 'error',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (category: Category) => deleteCategoryWithNominees(category),
    onSuccess: () => {
      addToast({
        title: 'Categoría eliminada',
        description: 'La esfera y sus nominados asociados fueron eliminados.',
        variant: 'info',
      });
    },
    onError: (err) => {
      addToast({
        title: 'Error al eliminar categoría',
        description: err.message,
        variant: 'error',
      });
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => syncOfficialCategories(),
    onSuccess: (createdCount) => {
      addToast({
        title:
          createdCount > 0
            ? `${createdCount} categorías oficiales cargadas`
            : 'Las 23 categorías ya están activas',
        description:
          createdCount > 0
            ? 'El árbol se actualizó en tiempo real con las categorías faltantes.'
            : 'No hacía falta agregar ninguna categoría.',
        variant: 'gold',
      });
    },
    onError: (err) => {
      addToast({
        title: 'Error al cargar categorías oficiales',
        description: err.message,
        variant: 'error',
      });
    },
  });

  return {
    createCategory: createMutation,
    updateCategory: updateMutation,
    toggleCategoryOpen: toggleOpenMutation,
    revealWinner: revealMutation,
    deleteCategory: deleteMutation,
    syncOfficialCategories: syncMutation,
  };
}

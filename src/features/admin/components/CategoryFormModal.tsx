import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import {
  categoryFormSchema,
  type CategoryFormInput,
  type CategoryFormValues,
} from '../schemas/admin.schemas';
import { TREE_SLOT_LABELS } from '@/features/tree/constants/treePositions';
import { TREE_POSITIONS, type Category, type TreePosition } from '@/types/awards.types';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: Category | null;
  usedPositions: Set<TreePosition>;
  isSubmitting: boolean;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
}

export function CategoryFormModal({
  isOpen,
  onClose,
  editingCategory,
  usedPositions,
  isSubmitting,
  onSubmit,
}: CategoryFormModalProps) {
  const firstFreePosition: TreePosition =
    editingCategory?.position ??
    TREE_POSITIONS.find((pos) => !usedPositions.has(pos)) ??
    1;

  const form = useForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      description: '',
      position: firstFreePosition,
      isOpen: true,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    form.reset({
      name: editingCategory?.name ?? '',
      description: editingCategory?.description ?? '',
      position: firstFreePosition,
      isOpen: editingCategory?.isOpen ?? true,
    });
  }, [editingCategory, firstFreePosition, form, isOpen]);

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
      subtitle="Asigna un nombre memorable y su posición exacta en el Árbol de Navidad (1 a 10)."
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Nombre de la categoría"
          placeholder="Ej. Mejor Bailarina"
          error={form.formState.errors.name?.message}
          {...form.register('name')}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="category-description"
            className="block text-xs font-semibold uppercase tracking-wider text-taupe-600"
          >
            Descripción breve (opcional)
          </label>
          <textarea
            id="category-description"
            rows={2}
            placeholder="Reconoce a quien encendió la pista toda la noche..."
            {...form.register('description')}
            className="w-full rounded-xl border border-sand-200 bg-white/85 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-taupe-600/60 focus:border-gold-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-500/25"
          />
          {form.formState.errors.description?.message ? (
            <p className="text-xs font-medium text-red-700">
              {form.formState.errors.description.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="category-position"
            className="block text-xs font-semibold uppercase tracking-wider text-taupe-600"
          >
            Posición en el árbol (Esfera 1 – 10)
          </label>
          <select
            id="category-position"
            {...form.register('position')}
            className="w-full rounded-xl border border-sand-200 bg-white/85 px-3.5 py-2.5 text-sm font-medium text-espresso-900 focus:border-gold-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-500/25"
          >
            {TREE_POSITIONS.map((pos) => {
              const isTaken = usedPositions.has(pos) && editingCategory?.position !== pos;
              return (
                <option key={pos} value={pos} disabled={isTaken}>
                  {TREE_SLOT_LABELS[pos]} {isTaken ? '(Ocupada)' : ''}
                </option>
              );
            })}
          </select>
          {form.formState.errors.position?.message ? (
            <p className="text-xs font-medium text-red-700">
              {form.formState.errors.position.message}
            </p>
          ) : null}
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-sand-200 bg-white/75 px-4 py-3">
          <input
            type="checkbox"
            {...form.register('isOpen')}
            disabled={editingCategory?.isRevealed}
            className="h-4 w-4 rounded border-sand-200 text-gold-600 focus:ring-gold-500"
          />
          <span className="text-sm font-medium text-espresso-900">
            Habilitar votación inmediatamente
          </span>
        </label>

        <div className="flex items-center justify-end gap-2.5 border-t border-sand-200 pt-4">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {editingCategory ? 'Guardar cambios' : 'Crear categoría'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

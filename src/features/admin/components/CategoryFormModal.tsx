import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import {
  categoryFormSchema,
  type CategoryFormInput,
  type CategoryFormValues,
} from '../schemas/admin.schemas';
import { TREE_SLOT_LABELS } from '@/features/tree/constants/treePositions';
import {
  MAX_CATEGORIES,
  TREE_POSITIONS,
  type Category,
  type TreePosition,
} from '@/types/awards.types';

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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
      allowCustomVote: true,
      photoUrl: '',
      photoFile: undefined,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    form.reset({
      name: editingCategory?.name ?? '',
      description: editingCategory?.description ?? '',
      position: firstFreePosition,
      isOpen: editingCategory?.isOpen ?? true,
      allowCustomVote: editingCategory?.allowCustomVote ?? true,
      photoUrl: editingCategory?.photoUrl ?? '',
      photoFile: undefined,
    });
    setPreviewUrl(editingCategory?.photoUrl ?? null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [editingCategory, firstFreePosition, form, isOpen]);

  const handleFileChange = (file: File | undefined) => {
    form.setValue('photoFile', file, { shouldValidate: true });
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(form.getValues('photoUrl') || null);
    }
  };

  const handleClearPhoto = () => {
    form.setValue('photoFile', undefined);
    form.setValue('photoUrl', '');
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
      subtitle={`Texto y foto opcional · Esfera en el Árbol (1 a ${MAX_CATEGORIES}).`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Nombre de la categoría (texto)"
          placeholder="Ej. Bailarina del año"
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
            placeholder="Reconoce a quien brilló en el escenario durante todo el año..."
            {...form.register('description')}
            className="w-full rounded-xl border border-sand-200 bg-white/85 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-taupe-600/60 focus:border-gold-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-500/25"
          />
          {form.formState.errors.description?.message ? (
            <p className="text-xs font-medium text-red-700">
              {form.formState.errors.description.message}
            </p>
          ) : null}
        </div>

        {/* Optional Category Photo (Upload or URL) */}
        <div className="space-y-2 rounded-2xl border border-sand-200 bg-white/70 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-taupe-600">
              Foto de categoría (opcional)
            </span>
            {previewUrl ? (
              <button
                type="button"
                onClick={handleClearPhoto}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline"
              >
                <X className="h-3 w-3" />
                Quitar foto
              </button>
            ) : null}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              handleFileChange(e.target.files?.[0]);
            }}
            className="sr-only"
            id="category-photo-input"
          />
          <label
            htmlFor="category-photo-input"
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-sand-200 bg-white/80 p-3 transition-colors hover:border-gold-500"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Vista previa de categoría"
                className="h-12 w-12 rounded-xl border border-gold-500/40 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sand-100 text-gold-600">
                <ImagePlus className="h-5 w-5" />
              </div>
            )}
            <div className="text-xs">
              <p className="font-semibold text-espresso-900">
                {previewUrl ? 'Cambiar imagen' : 'Subir imagen (JPG, PNG, WebP · máx 2 MB)'}
              </p>
              <p className="text-[11px] text-taupe-600">O pega una URL de imagen abajo</p>
            </div>
          </label>
          {form.formState.errors.photoFile?.message ? (
            <p className="text-xs font-medium text-red-700">
              {form.formState.errors.photoFile.message}
            </p>
          ) : null}

          <Input
            placeholder="https://... (URL de foto opcional)"
            error={form.formState.errors.photoUrl?.message}
            {...form.register('photoUrl', {
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                const val = e.target.value.trim();
                if (!form.getValues('photoFile')) {
                  setPreviewUrl(val || null);
                }
              },
            })}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="category-position"
            className="block text-xs font-semibold uppercase tracking-wider text-taupe-600"
          >
            Posición en el árbol (Esfera 1 – {MAX_CATEGORIES})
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

        <div className="space-y-2">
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

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-sand-200 bg-white/75 px-4 py-3">
            <input
              type="checkbox"
              {...form.register('allowCustomVote')}
              className="h-4 w-4 rounded border-sand-200 text-gold-600 focus:ring-gold-500"
            />
            <span className="text-sm font-medium text-espresso-900">
              Permitir que los votantes escriban una propuesta en texto libre
            </span>
          </label>
        </div>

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

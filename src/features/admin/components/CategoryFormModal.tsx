import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Plus, Trash2, Users, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  ACCEPTED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  categoryFormSchema,
  type CategoryFormInput,
  type CategoryFormValues,
} from '../schemas/admin.schemas';
import { useNomineeMutations } from '../hooks/useNomineeMutations';
import { TREE_SLOT_LABELS } from '@/features/tree/constants/treePositions';
import { getInitials } from '@/lib/utils';
import {
  MAX_CATEGORIES,
  TREE_POSITIONS,
  type Category,
  type Nominee,
  type TreePosition,
} from '@/types/awards.types';

export interface PendingOptionDraft {
  tempId: string;
  name: string;
  subtitle: string;
  photoUrl: string;
  photoFile: File | undefined;
  previewUrl: string | null;
}

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: Category | null;
  existingNominees: Nominee[];
  usedPositions: Set<TreePosition>;
  isSubmitting: boolean;
  onSubmit: (values: CategoryFormValues, pendingOptions: PendingOptionDraft[]) => Promise<void>;
}

export function CategoryFormModal({
  isOpen,
  onClose,
  editingCategory,
  existingNominees,
  usedPositions,
  isSubmitting,
  onSubmit,
}: CategoryFormModalProps) {
  const { createNominee, deleteNominee } = useNomineeMutations();

  // Category optional photo state
  const [categoryPreviewUrl, setCategoryPreviewUrl] = useState<string | null>(null);
  const categoryFileInputRef = useRef<HTMLInputElement | null>(null);

  // Inline Option (Nominee) builder state
  const [optionName, setOptionName] = useState('');
  const [optionSubtitle, setOptionSubtitle] = useState('');
  const [optionPhotoUrl, setOptionPhotoUrl] = useState('');
  const [optionPhotoFile, setOptionPhotoFile] = useState<File | undefined>(undefined);
  const [optionPreviewUrl, setOptionPreviewUrl] = useState<string | null>(null);
  const [optionError, setOptionError] = useState<string | null>(null);
  const [pendingOptions, setPendingOptions] = useState<PendingOptionDraft[]>([]);
  const optionFileInputRef = useRef<HTMLInputElement | null>(null);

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
      photoUrl: editingCategory?.photoUrl ?? '',
      photoFile: undefined,
    });
    setCategoryPreviewUrl(editingCategory?.photoUrl ?? null);
    setPendingOptions([]);
    setOptionName('');
    setOptionSubtitle('');
    setOptionPhotoUrl('');
    setOptionPhotoFile(undefined);
    setOptionPreviewUrl(null);
    setOptionError(null);
    if (categoryFileInputRef.current) categoryFileInputRef.current.value = '';
    if (optionFileInputRef.current) optionFileInputRef.current.value = '';
  }, [editingCategory, firstFreePosition, form, isOpen]);

  const handleCategoryFileChange = (file: File | undefined) => {
    form.setValue('photoFile', file, { shouldValidate: true });
    if (file) {
      setCategoryPreviewUrl(URL.createObjectURL(file));
    } else {
      setCategoryPreviewUrl(form.getValues('photoUrl') || null);
    }
  };

  const handleClearCategoryPhoto = () => {
    form.setValue('photoFile', undefined);
    form.setValue('photoUrl', '');
    setCategoryPreviewUrl(null);
    if (categoryFileInputRef.current) categoryFileInputRef.current.value = '';
  };

  const handleOptionFileChange = (file: File | undefined) => {
    setOptionError(null);
    if (!file) {
      setOptionPhotoFile(undefined);
      setOptionPreviewUrl(optionPhotoUrl.trim() || null);
      return;
    }

    if (!(ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
      setOptionError('Formato inválido. Usa JPG, PNG o WebP.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setOptionError('La foto supera el máximo de 2 MB.');
      return;
    }

    setOptionPhotoFile(file);
    setOptionPreviewUrl(URL.createObjectURL(file));
  };

  const resetOptionInputs = () => {
    setOptionName('');
    setOptionSubtitle('');
    setOptionPhotoUrl('');
    setOptionPhotoFile(undefined);
    setOptionPreviewUrl(null);
    setOptionError(null);
    if (optionFileInputRef.current) optionFileInputRef.current.value = '';
  };

  const handleAddOption = async () => {
    setOptionError(null);
    const trimmedName = optionName.trim();
    const trimmedUrl = optionPhotoUrl.trim();

    if (trimmedName.length < 2) {
      setOptionError('Escribe el nombre de la opción (mínimo 2 caracteres), ej. Dianita.');
      return;
    }

    if (trimmedUrl && !/^https?:\/\/.+/i.test(trimmedUrl)) {
      setOptionError('La URL de foto debe iniciar con http:// o https://');
      return;
    }

    if (editingCategory) {
      await createNominee.mutateAsync({
        categoryId: editingCategory.id,
        name: trimmedName,
        subtitle: optionSubtitle.trim(),
        photoUrl: trimmedUrl,
        photo: optionPhotoFile,
      });
      resetOptionInputs();
    } else {
      setPendingOptions((prev) => [
        ...prev,
        {
          tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: trimmedName,
          subtitle: optionSubtitle.trim(),
          photoUrl: trimmedUrl,
          photoFile: optionPhotoFile,
          previewUrl: optionPreviewUrl,
        },
      ]);
      resetOptionInputs();
    }
  };

  const handleDeleteExistingOption = async (nominee: Nominee) => {
    await deleteNominee.mutateAsync(nominee);
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values, pendingOptions);
  });

  const totalOptionsCount = editingCategory ? existingNominees.length : pendingOptions.length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCategory ? `Editar · ${editingCategory.name}` : 'Nueva Categoría'}
      subtitle="Configura la categoría y registra las opciones cerradas por las que votará el público."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Basic Category Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_170px]">
          <Input
            label="Nombre de la categoría"
            placeholder="Ej. Bailarina del año"
            error={form.formState.errors.name?.message}
            {...form.register('name')}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="category-position"
              className="block text-xs font-semibold uppercase tracking-wider text-taupe-600"
            >
              Orden (1 – {MAX_CATEGORIES})
            </label>
            <select
              id="category-position"
              {...form.register('position')}
              className="w-full rounded-xl border border-sand-200 bg-white/85 px-3 py-2.5 text-sm font-medium text-espresso-900 focus:border-gold-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-500/25"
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
          </div>
        </div>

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
            className="w-full rounded-xl border border-sand-200 bg-white/85 px-3.5 py-2 text-sm text-espresso-900 placeholder:text-taupe-600/60 focus:border-gold-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-500/25"
          />
        </div>

        {/* =================================================================== */}
        {/* INLINE OPTIONS / NOMINEES BUILDER (Dianita, Ivana, Andre, Frida...) */}
        {/* =================================================================== */}
        <div className="space-y-3.5 rounded-3xl border border-gold-500/45 bg-gold-300/15 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold-metallic text-espresso-900">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-espresso-900">
                  Opciones de votación ({totalOptionsCount})
                </h3>
                <p className="text-[11px] text-taupe-600">
                  Votación cerrada: el público solo podrá votar por las opciones que registres aquí.
                </p>
              </div>
            </div>
            <Badge variant="gold">Opción + Foto</Badge>
          </div>

          {/* Registered Options List */}
          {editingCategory ? (
            existingNominees.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {existingNominees.map((nominee, idx) => (
                  <div
                    key={nominee.id}
                    className="flex items-center justify-between gap-2.5 rounded-2xl border border-sand-200 bg-white/90 p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {nominee.photoUrl ? (
                        <img
                          src={nominee.photoUrl}
                          alt={nominee.name}
                          className="h-10 w-10 shrink-0 rounded-xl border border-sand-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-300/40 font-display text-xs font-bold text-espresso-900">
                          {getInitials(nominee.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase text-gold-600">
                          Opción {idx + 1}
                        </p>
                        <p className="truncate text-sm font-bold text-espresso-900">
                          {nominee.name}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={editingCategory.isRevealed || deleteNominee.isPending}
                      onClick={() => {
                        void handleDeleteExistingOption(nominee);
                      }}
                      title="Eliminar opción"
                      aria-label={`Eliminar ${nominee.name}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-taupe-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-gold-500/40 bg-white/60 py-4 text-center text-xs text-taupe-600">
                Aún no hay opciones. Agrega abajo por ejemplo: 1. Dianita, 2. Ivana, 3. Andre, 4.
                Frida...
              </p>
            )
          ) : pendingOptions.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {pendingOptions.map((opt, idx) => (
                <div
                  key={opt.tempId}
                  className="flex items-center justify-between gap-2.5 rounded-2xl border border-sand-200 bg-white/90 p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {opt.previewUrl ? (
                      <img
                        src={opt.previewUrl}
                        alt={opt.name}
                        className="h-10 w-10 shrink-0 rounded-xl border border-sand-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-300/40 font-display text-xs font-bold text-espresso-900">
                        {getInitials(opt.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase text-gold-600">
                        Opción {idx + 1}
                      </p>
                      <p className="truncate text-sm font-bold text-espresso-900">{opt.name}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingOptions((prev) => prev.filter((item) => item.tempId !== opt.tempId));
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-taupe-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {/* Add New Option Row */}
          {!editingCategory?.isRevealed ? (
            <div className="space-y-2.5 rounded-2xl border border-sand-200 bg-white/85 p-3.5">
              <p className="text-xs font-bold text-espresso-900">
                + Agregar opción #{totalOptionsCount + 1}
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Input
                  placeholder="Nombre (ej. Dianita, Ivana, Andre, Frida)"
                  value={optionName}
                  onChange={(e) => {
                    setOptionName(e.target.value);
                    setOptionError(null);
                  }}
                />
                <Input
                  placeholder="Detalle opcional (ej. Ballet Juvenil)"
                  value={optionSubtitle}
                  onChange={(e) => {
                    setOptionSubtitle(e.target.value);
                  }}
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  ref={optionFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    handleOptionFileChange(e.target.files?.[0]);
                  }}
                  className="sr-only"
                  id="inline-option-photo"
                />
                <label
                  htmlFor="inline-option-photo"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-gold-500/60 bg-sand-50 px-3 py-2 text-xs font-semibold text-espresso-900 transition-colors hover:bg-gold-300/25"
                >
                  {optionPreviewUrl ? (
                    <img
                      src={optionPreviewUrl}
                      alt="Foto opción"
                      className="h-6 w-6 rounded-md object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-gold-600" />
                  )}
                  <span>{optionPreviewUrl ? 'Cambiar foto' : 'Subir foto (opcional)'}</span>
                </label>

                <input
                  type="text"
                  placeholder="O pega URL de foto (opcional)"
                  value={optionPhotoUrl}
                  onChange={(e) => {
                    setOptionPhotoUrl(e.target.value);
                    if (!optionPhotoFile) {
                      setOptionPreviewUrl(e.target.value.trim() || null);
                    }
                  }}
                  className="flex-1 rounded-xl border border-sand-200 bg-white px-3 py-2 text-xs text-espresso-900 placeholder:text-taupe-600/60 focus:border-gold-500 focus:outline-none"
                />

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={createNominee.isPending}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() => {
                    void handleAddOption();
                  }}
                >
                  Agregar
                </Button>
              </div>

              {optionError ? (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {optionError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Optional Category Cover Photo (Compact) */}
        <div className="space-y-2 rounded-2xl border border-sand-200 bg-white/70 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-taupe-600">
              Foto de portada de la categoría (opcional)
            </span>
            {categoryPreviewUrl ? (
              <button
                type="button"
                onClick={handleClearCategoryPhoto}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline"
              >
                <X className="h-3 w-3" />
                Quitar
              </button>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              ref={categoryFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleCategoryFileChange(e.target.files?.[0]);
              }}
              className="sr-only"
              id="category-photo-input"
            />
            <label
              htmlFor="category-photo-input"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-sand-200 bg-white px-3 py-2 text-xs font-semibold text-espresso-900 hover:border-gold-500"
            >
              {categoryPreviewUrl ? (
                <img
                  src={categoryPreviewUrl}
                  alt="Portada"
                  className="h-6 w-6 rounded-md object-cover"
                />
              ) : (
                <ImagePlus className="h-4 w-4 text-gold-600" />
              )}
              <span>{categoryPreviewUrl ? 'Cambiar portada' : 'Subir imagen'}</span>
            </label>

            <input
              type="text"
              placeholder="https://... (URL de imagen opcional)"
              {...form.register('photoUrl', {
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  const val = e.target.value.trim();
                  if (!form.getValues('photoFile')) {
                    setCategoryPreviewUrl(val || null);
                  }
                },
              })}
              className="flex-1 rounded-xl border border-sand-200 bg-white px-3 py-2 text-xs text-espresso-900 placeholder:text-taupe-600/60 focus:border-gold-500 focus:outline-none"
            />
          </div>
          {form.formState.errors.photoUrl?.message ? (
            <p className="text-xs font-medium text-red-700">
              {form.formState.errors.photoUrl.message}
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
            Cerrar
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {editingCategory ? 'Guardar cambios' : 'Crear categoría'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

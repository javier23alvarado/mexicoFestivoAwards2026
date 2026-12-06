import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Trash2, UploadCloud, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
  nomineeFormSchema,
  type NomineeFormInput,
  type NomineeFormValues,
} from '../schemas/admin.schemas';
import { useNomineeMutations } from '../hooks/useNomineeMutations';
import type { Category, Nominee } from '@/types/awards.types';

interface NomineeManagerProps {
  categories: Category[];
  nomineesByCategory: Map<string, Nominee[]>;
}

export function NomineeManager({ categories, nomineesByCategory }: NomineeManagerProps) {
  const { createNominee, deleteNominee } = useNomineeMutations();
  const [filterCategoryId, setFilterCategoryId] = useState<string>('all');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<NomineeFormInput, unknown, NomineeFormValues>({
    resolver: zodResolver(nomineeFormSchema),
    defaultValues: {
      categoryId: categories[0]?.id ?? '',
      name: '',
      subtitle: '',
    },
  });

  useEffect(() => {
    const firstCategory = categories[0];
    if (firstCategory && !form.getValues('categoryId')) {
      form.setValue('categoryId', firstCategory.id);
    }
  }, [categories, form]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (file: File | undefined) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    form.setValue('photo', file, { shouldValidate: true });
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    await createNominee.mutateAsync({
      categoryId: values.categoryId,
      name: values.name,
      subtitle: values.subtitle,
      photo: values.photo,
    });
    form.reset({
      categoryId: values.categoryId,
      name: '',
      subtitle: '',
    });
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  });

  const handleDelete = async (nominee: Nominee) => {
    const ok = window.confirm(`¿Eliminar a "${nominee.name}" de los nominados?`);
    if (!ok) return;
    await deleteNominee.mutateAsync(nominee);
  };

  const visibleCategories =
    filterCategoryId === 'all'
      ? categories
      : categories.filter((c) => c.id === filterCategoryId);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
      {/* Add Nominee Form */}
      <div className="glass-card h-fit rounded-3xl p-6">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-metallic text-espresso-900">
            <UserPlus className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-espresso-900">Agregar Nominado</h2>
            <p className="text-xs text-taupe-600">JPG, PNG o WebP · Máx. 2 MB (compresión automática)</p>
          </div>
        </div>

        {categories.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-sand-200 p-4 text-xs text-taupe-600">
            Crea al menos una categoría primero para poder registrar nominados.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="nominee-category"
                className="block text-xs font-semibold uppercase tracking-wider text-taupe-600"
              >
                Categoría
              </label>
              <select
                id="nominee-category"
                {...form.register('categoryId')}
                className="w-full rounded-xl border border-sand-200 bg-white/85 px-3.5 py-2.5 text-sm font-medium text-espresso-900 focus:border-gold-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-500/25"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    #{cat.position} · {cat.name}
                  </option>
                ))}
              </select>
              {form.formState.errors.categoryId?.message ? (
                <p className="text-xs font-medium text-red-700">
                  {form.formState.errors.categoryId.message}
                </p>
              ) : null}
            </div>

            <Input
              label="Nombre completo"
              placeholder="Ej. Sofía Mendoza"
              error={form.formState.errors.name?.message}
              {...form.register('name')}
            />

            <Input
              label="Subtítulo o área (opcional)"
              placeholder="Ej. Equipo Creativo · CDMX"
              error={form.formState.errors.subtitle?.message}
              {...form.register('subtitle')}
            />

            {/* Image Upload Dropzone */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-taupe-600">
                Fotografía del nominado
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  handleFileChange(e.target.files?.[0]);
                }}
                className="sr-only"
                id="nominee-photo-input"
              />
              <label
                htmlFor="nominee-photo-input"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand-200 bg-white/70 p-4 text-center transition-colors hover:border-gold-500 hover:bg-white"
              >
                {previewUrl ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={previewUrl}
                      alt="Vista previa"
                      className="h-16 w-16 rounded-2xl border border-gold-500/50 object-cover"
                    />
                    <div className="text-left">
                      <p className="text-xs font-semibold text-espresso-900">Imagen lista</p>
                      <p className="text-[11px] text-taupe-600">Haz clic para cambiarla</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <ImagePlus className="h-7 w-7 text-gold-600" />
                    <span className="text-xs font-semibold text-espresso-900">
                      Seleccionar retrato
                    </span>
                    <span className="text-[11px] text-taupe-600">
                      JPG, PNG o WebP hasta 2 MB
                    </span>
                  </>
                )}
              </label>
              {form.formState.errors.photo?.message ? (
                <p className="text-xs font-medium text-red-700">
                  {form.formState.errors.photo.message}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={createNominee.isPending}
              leftIcon={<UploadCloud className="h-4 w-4" />}
              className="w-full"
            >
              Subir y registrar nominado
            </Button>
          </form>
        )}
      </div>

      {/* Existing Nominees Directory */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-espresso-900">
            Directorio de Nominados
          </h2>
          <select
            aria-label="Filtrar nominados por categoría"
            value={filterCategoryId}
            onChange={(e) => {
              setFilterCategoryId(e.target.value);
            }}
            className="rounded-xl border border-sand-200 bg-white/85 px-3 py-2 text-xs font-semibold text-espresso-900 focus:border-gold-500 focus:outline-none"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                #{cat.position} · {cat.name}
              </option>
            ))}
          </select>
        </div>

        {visibleCategories.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center text-sm text-taupe-600">
            No hay categorías disponibles para mostrar.
          </div>
        ) : (
          <div className="space-y-4">
            {visibleCategories.map((category) => {
              const list = nomineesByCategory.get(category.id) ?? [];
              return (
                <div key={category.id} className="glass-card rounded-3xl p-5">
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="gold">#{category.position}</Badge>
                      <h3 className="font-display text-lg font-semibold text-espresso-900">
                        {category.name}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-taupe-600">
                      {list.length} {list.length === 1 ? 'nominado' : 'nominados'}
                    </span>
                  </div>

                  {list.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-sand-200 py-5 text-center text-xs text-taupe-600">
                      Sin nominados en esta categoría aún.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {list.map((nominee) => (
                        <div
                          key={nominee.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white/80 p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={nominee.photoUrl}
                              alt={nominee.name}
                              className="h-12 w-12 shrink-0 rounded-xl border border-sand-200 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-semibold text-espresso-900">
                                {nominee.name}
                              </p>
                              {nominee.subtitle ? (
                                <p className="truncate text-xs text-taupe-600">
                                  {nominee.subtitle}
                                </p>
                              ) : null}
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={category.isRevealed || deleteNominee.isPending}
                            onClick={() => {
                              void handleDelete(nominee);
                            }}
                            title={
                              category.isRevealed
                                ? 'No se pueden eliminar nominados de una categoría ya revelada'
                                : 'Eliminar nominado'
                            }
                            aria-label={`Eliminar a ${nominee.name}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-taupe-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

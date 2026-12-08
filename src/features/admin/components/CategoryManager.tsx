import { useState } from 'react';
import {
  Award,
  Edit3,
  Lock,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CategoryFormModal, type PendingOptionDraft } from './CategoryFormModal';
import { RevealConfirmationModal } from './RevealConfirmationModal';
import { useCategoryMutations } from '../hooks/useCategoryMutations';
import { useNomineeMutations } from '../hooks/useNomineeMutations';
import type { CategoryFormValues } from '../schemas/admin.schemas';
import {
  MAX_CATEGORIES,
  type Category,
  type CategoryAnalytics,
  type Nominee,
  type TreePosition,
} from '@/types/awards.types';

interface CategoryManagerProps {
  categories: Category[];
  nomineesByCategory: Map<string, Nominee[]>;
  analyticsByCategory: Map<string, CategoryAnalytics>;
}

export function CategoryManager({
  categories,
  nomineesByCategory,
  analyticsByCategory,
}: CategoryManagerProps) {
  const {
    createCategory,
    updateCategory,
    toggleCategoryOpen,
    revealWinner,
    deleteCategory,
    syncOfficialCategories,
  } = useCategoryMutations();
  const { createNominee } = useNomineeMutations();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [revealTargetCategoryId, setRevealTargetCategoryId] = useState<string | null>(null);

  const editingCategory = editingCategoryId
    ? (categories.find((c) => c.id === editingCategoryId) ?? null)
    : null;
  const editingNominees = editingCategory ? (nomineesByCategory.get(editingCategory.id) ?? []) : [];

  const usedPositions = new Set<TreePosition>(categories.map((c) => c.position));
  const canCreateMore = categories.length < MAX_CATEGORIES;

  const revealAnalytics = revealTargetCategoryId
    ? (analyticsByCategory.get(revealTargetCategoryId) ?? null)
    : null;

  const handleOpenCreate = () => {
    setEditingCategoryId(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setEditingCategoryId(category.id);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (
    values: CategoryFormValues,
    pendingOptions: PendingOptionDraft[]
  ) => {
    if (editingCategory) {
      await updateCategory.mutateAsync({
        categoryId: editingCategory.id,
        name: values.name,
        description: values.description,
        position: values.position,
        isOpen: values.isOpen,
        allowCustomVote: false,
        photoUrl: values.photoUrl,
        photoFile: values.photoFile,
        previousStoragePath: editingCategory.storagePath,
      });
    } else {
      const newCategoryId = await createCategory.mutateAsync({
        name: values.name,
        description: values.description,
        position: values.position,
        isOpen: values.isOpen,
        allowCustomVote: false,
        photoUrl: values.photoUrl,
        photoFile: values.photoFile,
      });

      for (const opt of pendingOptions) {
        await createNominee.mutateAsync({
          categoryId: newCategoryId,
          name: opt.name,
          subtitle: opt.subtitle,
          photoUrl: opt.photoUrl,
          photo: opt.photoFile,
        });
      }
    }
    setIsFormOpen(false);
    setEditingCategoryId(null);
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `¿Eliminar la categoría "${category.name}" y todas sus opciones asociadas? Esta acción no se puede deshacer.`
    );
    if (!confirmed) return;
    await deleteCategory.mutateAsync(category);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-espresso-900">
            Categorías y Opciones ({categories.length}/{MAX_CATEGORIES})
          </h2>
          <p className="text-xs text-taupe-600">
            Pulsa <strong>Editar / Opciones</strong> en cualquier categoría para agregar sus
            candidatos (ej. Dianita, Ivana, Andre, Frida) con foto.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canCreateMore ? (
            <Button
              variant="outline"
              size="sm"
              isLoading={syncOfficialCategories.isPending}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => {
                syncOfficialCategories.mutate();
              }}
            >
              Cargar 23 oficiales
            </Button>
          ) : null}

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            disabled={!canCreateMore}
            onClick={handleOpenCreate}
          >
            {canCreateMore ? 'Nueva categoría' : `Límite de ${MAX_CATEGORIES} alcanzado`}
          </Button>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="font-display text-xl font-semibold text-espresso-900">
            Aún no hay categorías cargadas
          </p>
          <p className="mt-1 text-sm text-taupe-600">
            Carga en un clic las 23 categorías oficiales de MexicoFestivo Awards 2026 o crea una
            manualmente.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              variant="primary"
              isLoading={syncOfficialCategories.isPending}
              leftIcon={<Sparkles className="h-4 w-4" />}
              onClick={() => {
                syncOfficialCategories.mutate();
              }}
            >
              Cargar las 23 categorías oficiales
            </Button>
            <Button
              variant="outline"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={handleOpenCreate}
            >
              Crear manualmente
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {categories.map((category) => {
            const nominees = nomineesByCategory.get(category.id) ?? [];
            const analytics = analyticsByCategory.get(category.id);
            const totalVotes = analytics?.totalVotes ?? 0;
            const hasCandidates = nominees.length > 0;

            return (
              <div
                key={category.id}
                className="glass-card flex flex-col justify-between gap-4 rounded-3xl p-5"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {category.photoUrl ? (
                        <img
                          src={category.photoUrl}
                          alt={category.name}
                          className="h-10 w-10 shrink-0 rounded-full border-2 border-gold-500/60 object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-metallic font-display text-sm font-bold text-espresso-900 shadow-sm">
                          #{category.position}
                        </span>
                      )}
                      <div>
                        <h3 className="font-display text-lg font-bold text-espresso-900">
                          {category.position}. {category.name}
                        </h3>
                        {category.description ? (
                          <p className="line-clamp-1 text-xs text-taupe-600">
                            {category.description}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {category.isRevealed ? (
                        <Badge variant="gold">
                          <Sparkles className="h-3 w-3 text-gold-600" />
                          Revelada
                        </Badge>
                      ) : category.isOpen ? (
                        <Badge variant="palm">Abierta</Badge>
                      ) : (
                        <Badge variant="sand">Pausada</Badge>
                      )}
                    </div>
                  </div>

                  {/* Quick preview chips of registered options */}
                  {nominees.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {nominees.slice(0, 6).map((nom, idx) => (
                        <span
                          key={nom.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white/85 px-2.5 py-0.5 text-[11px] font-medium text-espresso-900"
                        >
                          {nom.photoUrl ? (
                            <img
                              src={nom.photoUrl}
                              alt=""
                              className="h-4 w-4 rounded-full object-cover"
                            />
                          ) : null}
                          <span>
                            {idx + 1}. {nom.name}
                          </span>
                        </span>
                      ))}
                      {nominees.length > 6 ? (
                        <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[11px] text-taupe-600">
                          +{nominees.length - 6} más
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs italic text-taupe-600">
                      Sin opciones registradas aún — pulsa &ldquo;Editar / Opciones&rdquo; para
                      agregarlas.
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs text-taupe-600">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-sand-100/90 px-2.5 py-1 font-medium text-espresso-900">
                      <Users className="h-3.5 w-3.5 text-gold-600" />
                      {nominees.length} {nominees.length === 1 ? 'opción' : 'opciones'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-sand-100/90 px-2.5 py-1 font-medium text-espresso-900">
                      <Award className="h-3.5 w-3.5 text-palm-500" />
                      {totalVotes} votos en vivo
                    </span>
                    {analytics?.hasTie && !category.isRevealed ? (
                      <Badge variant="danger">Empate técnico</Badge>
                    ) : null}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-200/80 pt-3.5">
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      onClick={() => {
                        handleOpenEdit(category);
                      }}
                    >
                      Editar / Opciones
                    </Button>

                    {!category.isRevealed ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={
                          category.isOpen ? (
                            <Lock className="h-3.5 w-3.5" />
                          ) : (
                            <Unlock className="h-3.5 w-3.5" />
                          )
                        }
                        onClick={() => {
                          toggleCategoryOpen.mutate({
                            categoryId: category.id,
                            isOpen: !category.isOpen,
                          });
                        }}
                      >
                        {category.isOpen ? 'Pausar' : 'Abrir'}
                      </Button>
                    ) : null}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-700 hover:bg-red-50 hover:text-red-800"
                      onClick={() => {
                        void handleDelete(category);
                      }}
                      aria-label={`Eliminar ${category.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* Master Reveal Control */}
                  {category.isRevealed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-600">
                      <Sparkles className="h-3.5 w-3.5" />
                      Ganador publicado
                    </span>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!hasCandidates}
                      leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setRevealTargetCategoryId(category.id);
                      }}
                    >
                      Liberar Ganador
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CategoryFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingCategoryId(null);
        }}
        editingCategory={editingCategory}
        existingNominees={editingNominees}
        usedPositions={usedPositions}
        isSubmitting={createCategory.isPending || updateCategory.isPending || createNominee.isPending}
        onSubmit={handleFormSubmit}
      />

      <RevealConfirmationModal
        analytics={revealAnalytics}
        onClose={() => {
          setRevealTargetCategoryId(null);
        }}
        isSubmitting={revealWinner.isPending}
        onConfirmReveal={async (params) => {
          await revealWinner.mutateAsync(params);
        }}
      />
    </div>
  );
}

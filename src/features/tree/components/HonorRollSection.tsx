import { Trophy } from 'lucide-react';
import {
  MAX_CATEGORIES,
  TREE_POSITIONS,
  type Category,
  type TreePosition,
  type WinnerDisplay,
} from '@/types/awards.types';
import { HonorRollCard } from './HonorRollCard';

interface HonorRollSectionProps {
  categories: Category[];
  winnersByCategoryId: Map<string, WinnerDisplay>;
  latestRevealedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
}

export function HonorRollSection({
  categories,
  winnersByCategoryId,
  latestRevealedCategoryId,
  onSelectCategory,
}: HonorRollSectionProps) {
  const categoryByPosition = new Map<TreePosition, Category>(
    categories.map((cat) => [cat.position, cat])
  );

  const revealedCount = winnersByCategoryId.size;

  return (
    <section
      id="cuadro-de-honor"
      aria-labelledby="honor-roll-heading"
      className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-300/30 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-espresso-900">
            <Trophy className="h-3.5 w-3.5 text-gold-600" />
            Resultados Oficiales
          </div>
          <h2
            id="honor-roll-heading"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-espresso-900 sm:text-4xl"
          >
            Cuadro de Honor —{' '}
            <span className="gold-text-gradient">Ganadores 2026</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-taupe-600">
            Cada sobre dorado se abre automáticamente en tiempo real en cuanto el comité libera la
            categoría durante la gala.
          </p>
        </div>

        <div className="glass-card rounded-2xl px-5 py-3 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-taupe-600">
            Categorías reveladas
          </p>
          <p className="mt-0.5 font-display text-2xl font-bold text-espresso-900">
            {revealedCount}{' '}
            <span className="text-base font-normal text-taupe-600">/ {MAX_CATEGORIES}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TREE_POSITIONS.map((position) => {
          const category = categoryByPosition.get(position);
          const winnerDisplay = category ? winnersByCategoryId.get(category.id) : undefined;

          return (
            <HonorRollCard
              key={position}
              position={position}
              category={category}
              winnerDisplay={winnerDisplay}
              isHighlighted={Boolean(category) && latestRevealedCategoryId === category?.id}
              onInspect={onSelectCategory}
            />
          );
        })}
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { TREE_DISPLAY_ROWS, TREE_VISIBLE_ORNAMENTS } from '../constants/treePositions';
import { TreeStar } from './TreeStar';
import { TreeOrnament } from './TreeOrnament';
import type { Category, Nominee, Vote, WinnerDisplay } from '@/types/awards.types';

/**
 * Staggered independent cadence for each of the 15 ornaments so the tree updates
 * gradually and organically (e.g. sphere 1 at 5s/10s, sphere 2 at 3s/8s, etc.)
 * rather than flipping all 15 spheres at once.
 */
const SLOT_SCHEDULES: ReadonlyArray<{ initialDelayMs: number; intervalMs: number }> = [
  { initialDelayMs: 5000, intervalMs: 5000 }, // Esfera 1: 5s, 10s, 15s...
  { initialDelayMs: 3000, intervalMs: 5000 }, // Esfera 2: 3s, 8s, 13s...
  { initialDelayMs: 1800, intervalMs: 5400 }, // Esfera 3
  { initialDelayMs: 4200, intervalMs: 5200 }, // Esfera 4
  { initialDelayMs: 2400, intervalMs: 5600 }, // Esfera 5
  { initialDelayMs: 6000, intervalMs: 5000 }, // Esfera 6
  { initialDelayMs: 3600, intervalMs: 5800 }, // Esfera 7
  { initialDelayMs: 1200, intervalMs: 5200 }, // Esfera 8
  { initialDelayMs: 4800, intervalMs: 5400 }, // Esfera 9
  { initialDelayMs: 2800, intervalMs: 6000 }, // Esfera 10
  { initialDelayMs: 5400, intervalMs: 5200 }, // Esfera 11
  { initialDelayMs: 2000, intervalMs: 5600 }, // Esfera 12
  { initialDelayMs: 3900, intervalMs: 5000 }, // Esfera 13
  { initialDelayMs: 6400, intervalMs: 5400 }, // Esfera 14
  { initialDelayMs: 3300, intervalMs: 5200 }, // Esfera 15
];

interface ChristmasTreeProps {
  categories: Category[];
  nomineesByCategory: Map<string, Nominee[]>;
  votesByCategoryId: Map<string, Vote>;
  winnersByCategoryId: Map<string, WinnerDisplay>;
  latestRevealedCategoryId: string | null;
  isPaused?: boolean;
  onPreviewCategory: (categoryId: string) => void;
}

function pickInitialRandomIds(categories: Category[], count: number): string[] {
  const ids = categories.map((c) => c.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = ids[i];
    const target = ids[j];
    if (current !== undefined && target !== undefined) {
      ids[i] = target;
      ids[j] = current;
    }
  }
  return ids.slice(0, count);
}

/**
 * Replaces a single ornament slot with a random category NOT currently visible
 * anywhere else on the tree (guaranteeing zero duplicate categories on screen).
 */
function rotateSingleSlot(
  currentIds: string[],
  slotIndex: number,
  allCategoryIds: string[]
): string[] {
  if (allCategoryIds.length <= currentIds.length) {
    return currentIds;
  }

  const visibleSet = new Set(currentIds);
  const currentId = currentIds[slotIndex];
  const unseenPool = allCategoryIds.filter((id) => !visibleSet.has(id) && id !== currentId);

  if (unseenPool.length === 0) {
    return currentIds;
  }

  const randomIndex = Math.floor(Math.random() * unseenPool.length);
  const nextId = unseenPool[randomIndex];
  if (!nextId) return currentIds;

  const updated = [...currentIds];
  updated[slotIndex] = nextId;
  return updated;
}

export function ChristmasTree({
  categories,
  nomineesByCategory,
  votesByCategoryId,
  winnersByCategoryId,
  latestRevealedCategoryId,
  isPaused = false,
  onPreviewCategory,
}: ChristmasTreeProps) {
  const [displayedIds, setDisplayedIds] = useState<string[]>([]);

  const categoryById = useMemo(
    () => new Map<string, Category>(categories.map((cat) => [cat.id, cat])),
    [categories]
  );

  const allCategoryIds = useMemo(() => categories.map((cat) => cat.id), [categories]);

  // Hydrate initial 15 ornaments
  useEffect(() => {
    if (categories.length === 0) {
      setDisplayedIds([]);
      return;
    }
    setDisplayedIds((prev) => {
      const validPrev = prev.filter((id) => categoryById.has(id));
      if (validPrev.length === Math.min(TREE_VISIBLE_ORNAMENTS, categories.length)) {
        return validPrev;
      }
      return pickInitialRandomIds(categories, TREE_VISIBLE_ORNAMENTS);
    });
  }, [categories, categoryById]);

  // Gradual staggered rotation: each of the 15 ornaments transitions on its own calm schedule
  useEffect(() => {
    if (allCategoryIds.length <= TREE_VISIBLE_ORNAMENTS || isPaused) return;

    const timeoutIds: number[] = [];
    const intervalIds: number[] = [];

    SLOT_SCHEDULES.forEach((schedule, slotIndex) => {
      const timeoutId = window.setTimeout(() => {
        setDisplayedIds((prev) => rotateSingleSlot(prev, slotIndex, allCategoryIds));

        const intervalId = window.setInterval(() => {
          setDisplayedIds((prev) => rotateSingleSlot(prev, slotIndex, allCategoryIds));
        }, schedule.intervalMs);

        intervalIds.push(intervalId);
      }, schedule.initialDelayMs);

      timeoutIds.push(timeoutId);
    });

    return () => {
      for (const id of timeoutIds) {
        window.clearTimeout(id);
      }
      for (const id of intervalIds) {
        window.clearInterval(id);
      }
    };
  }, [allCategoryIds, isPaused]);

  const displayedCategories = useMemo(
    () =>
      Array.from({ length: TREE_VISIBLE_ORNAMENTS }, (_, index) => {
        const id = displayedIds[index];
        return id ? categoryById.get(id) : undefined;
      }),
    [categoryById, displayedIds]
  );

  return (
    <section
      aria-label="Árbol de Navidad Interactivo de 15 Esferas"
      className="relative mx-auto w-full max-w-4xl py-3 sm:py-6"
    >
      {/* Single Responsive Golden-Stroke Christmas Tree Silhouette SVG */}
      <div
        className="pointer-events-none absolute inset-x-0 top-6 bottom-6 -z-10 flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 820 820"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full max-w-3xl opacity-85"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient
              id="tree-stroke"
              x1="410"
              y1="20"
              x2="410"
              y2="740"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#D4AF37" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#B89225" stopOpacity="0.28" />
            </linearGradient>
            <radialGradient id="tree-fill" cx="50%" cy="48%" r="50%">
              <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.3" />
              <stop offset="65%" stopColor="#E5D3B3" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path d="M410 24 L760 715 L60 715 Z" fill="url(#tree-fill)" />

          <motion.path
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.3, ease: 'easeInOut' }}
            d="M410 28 C480 190, 610 445, 760 710 Q410 760 60 710 C210 445, 340 190, 410 28 Z"
            stroke="url(#tree-stroke)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          <path
            d="M325 185 Q410 218 495 185"
            stroke="#D4AF37"
            strokeOpacity="0.38"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <path
            d="M250 325 Q410 370 570 325"
            stroke="#D4AF37"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <path
            d="M175 475 Q410 530 645 475"
            stroke="#D4AF37"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <path
            d="M100 630 Q410 695 720 630"
            stroke="#D4AF37"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />

          <path
            d="M378 738 L442 738 L452 798 Q410 810 368 798 Z"
            fill="#E5D3B3"
            fillOpacity="0.5"
            stroke="#B89225"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          <circle cx="290" cy="155" r="3" fill="#D4AF37" fillOpacity="0.55" />
          <circle cx="540" cy="180" r="2.5" fill="#F3E5AB" fillOpacity="0.85" />
          <circle cx="195" cy="370" r="3.5" fill="#D4AF37" fillOpacity="0.45" />
          <circle cx="635" cy="390" r="3" fill="#D4AF37" fillOpacity="0.5" />
          <circle cx="120" cy="590" r="2.5" fill="#B89225" fillOpacity="0.4" />
          <circle cx="700" cy="600" r="3.5" fill="#F3E5AB" fillOpacity="0.75" />
        </svg>
      </div>

      {/* Apex Glowing Star */}
      <div className="mb-3 flex justify-center sm:mb-4">
        <TreeStar />
      </div>

      {/* Single Responsive 1-2-3-4-5 Pyramid (Always 15 Ornaments) */}
      <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-5 md:gap-6">
        {TREE_DISPLAY_ROWS.map((tier) => (
          <div
            key={tier.row}
            className="flex flex-nowrap items-start justify-center gap-2 sm:gap-5 md:gap-7"
          >
            {tier.slotIndices.map((slotIndex) => {
              const category = displayedCategories[slotIndex];
              const nominees = category ? (nomineesByCategory.get(category.id) ?? []) : [];
              const hasVoted = category ? votesByCategoryId.has(category.id) : false;
              const winnerDisplay = category ? winnersByCategoryId.get(category.id) : undefined;

              return (
                <TreeOrnament
                  key={slotIndex}
                  slotIndex={slotIndex}
                  category={category}
                  nomineeCount={nominees.length}
                  hasVoted={hasVoted}
                  winnerDisplay={winnerDisplay}
                  isRecentlyRevealed={
                    Boolean(category) && latestRevealedCategoryId === category?.id
                  }
                  onSelect={onPreviewCategory}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend & Rotation Status Bar */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-[11px] text-taupe-600 sm:mt-10 sm:text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/35 bg-white/80 px-3 py-1 font-medium text-espresso-900 backdrop-blur-sm">
          <RefreshCw className="h-3 w-3 animate-spin text-gold-600 [animation-duration:8s]" />
          Toca una esfera para ver opciones · Cambio paulatino ({categories.length} categorías)
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white/75 px-3 py-1 backdrop-blur-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-gold-500" />
          Abierta
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white/75 px-3 py-1 backdrop-blur-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-palm-500" />
          Votada
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white/75 px-3 py-1 backdrop-blur-sm">
          <span className="h-2.5 w-2.5 rounded-full border border-gold-600 bg-gold-300" />
          Ganador revelado
        </span>
      </div>
    </section>
  );
}

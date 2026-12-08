import { motion } from 'framer-motion';
import { TREE_PYRAMID_ROWS } from '../constants/treePositions';
import { TreeStar } from './TreeStar';
import { TreeOrnament } from './TreeOrnament';
import type { Category, Nominee, TreePosition, Vote, WinnerDisplay } from '@/types/awards.types';

interface ChristmasTreeProps {
  categories: Category[];
  nomineesByCategory: Map<string, Nominee[]>;
  votesByCategoryId: Map<string, Vote>;
  winnersByCategoryId: Map<string, WinnerDisplay>;
  latestRevealedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
}

export function ChristmasTree({
  categories,
  nomineesByCategory,
  votesByCategoryId,
  winnersByCategoryId,
  latestRevealedCategoryId,
  onSelectCategory,
}: ChristmasTreeProps) {
  const categoryByPosition = new Map<TreePosition, Category>(
    categories.map((cat) => [cat.position, cat])
  );

  return (
    <section
      aria-label="Árbol de Navidad Interactivo de 23 Categorías"
      className="relative mx-auto w-full max-w-7xl py-4 sm:py-8"
    >
      {/* Stylized Golden-Stroke Christmas Tree Silhouette SVG Backdrop */}
      <div
        className="pointer-events-none absolute inset-x-0 top-10 bottom-8 -z-10 flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1100 980"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full max-w-6xl opacity-80"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient
              id="tree-stroke"
              x1="550"
              y1="20"
              x2="550"
              y2="900"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#D4AF37" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#B89225" stopOpacity="0.25" />
            </linearGradient>
            <radialGradient id="tree-fill" cx="50%" cy="48%" r="50%">
              <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.28" />
              <stop offset="65%" stopColor="#E5D3B3" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path d="M550 24 L1020 870 L80 870 Z" fill="url(#tree-fill)" />

          <motion.path
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            d="M550 28 C640 220, 815 535, 1020 865 Q550 925 80 865 C285 535, 460 220, 550 28 Z"
            stroke="url(#tree-stroke)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Decorative garland arcs across 6 pyramid tiers */}
          <path
            d="M440 205 Q550 245 660 205"
            stroke="#D4AF37"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <path
            d="M350 355 Q550 408 750 355"
            stroke="#D4AF37"
            strokeOpacity="0.34"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <path
            d="M265 510 Q550 572 835 510"
            stroke="#D4AF37"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <path
            d="M175 670 Q550 742 925 670"
            stroke="#D4AF37"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <path
            d="M105 830 Q550 905 995 830"
            stroke="#D4AF37"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />

          {/* Tree Trunk Accent */}
          <path
            d="M512 895 L588 895 L600 960 Q550 972 500 960 Z"
            fill="#E5D3B3"
            fillOpacity="0.45"
            stroke="#B89225"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          {/* Floating Golden Dust Dots */}
          <circle cx="400" cy="175" r="3" fill="#D4AF37" fillOpacity="0.55" />
          <circle cx="725" cy="210" r="2.5" fill="#F3E5AB" fillOpacity="0.85" />
          <circle cx="290" cy="410" r="3.5" fill="#D4AF37" fillOpacity="0.45" />
          <circle cx="830" cy="435" r="3" fill="#D4AF37" fillOpacity="0.5" />
          <circle cx="170" cy="700" r="2.5" fill="#B89225" fillOpacity="0.4" />
          <circle cx="930" cy="715" r="3.5" fill="#F3E5AB" fillOpacity="0.75" />
        </svg>
      </div>

      {/* Apex Glowing Star */}
      <div className="mb-4 flex justify-center">
        <TreeStar />
      </div>

      {/* Pyramidal 1-2-3-4-6-7 Ornament Rows (23 Categories) */}
      <div className="relative z-10 flex flex-col items-center gap-5 sm:gap-7">
        {TREE_PYRAMID_ROWS.map((tier) => (
          <div
            key={tier.row}
            className="flex flex-wrap items-start justify-center gap-3.5 sm:gap-5 lg:gap-6"
          >
            {tier.positions.map((pos) => {
              const category = categoryByPosition.get(pos);
              const nominees = category ? (nomineesByCategory.get(category.id) ?? []) : [];
              const hasVoted = category ? votesByCategoryId.has(category.id) : false;
              const winnerDisplay = category ? winnersByCategoryId.get(category.id) : undefined;

              return (
                <TreeOrnament
                  key={pos}
                  position={pos}
                  category={category}
                  nomineeCount={nominees.length}
                  hasVoted={hasVoted}
                  winnerDisplay={winnerDisplay}
                  isRecentlyRevealed={
                    Boolean(category) && latestRevealedCategoryId === category?.id
                  }
                  onSelect={onSelectCategory}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend Pill Bar */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs text-taupe-600">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white/75 px-3 py-1 backdrop-blur-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-gold-500" />
          Abierta para votar
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white/75 px-3 py-1 backdrop-blur-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-palm-500" />
          Voto confirmado
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white/75 px-3 py-1 backdrop-blur-sm">
          <span className="h-2.5 w-2.5 rounded-full border border-gold-600 bg-gold-300" />
          Ganador revelado
        </span>
      </div>
    </section>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Crown, Sparkles, Users } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import type { Category, WinnerDisplay } from '@/types/awards.types';

interface TreeOrnamentProps {
  slotIndex: number;
  category: Category | undefined;
  nomineeCount: number;
  hasVoted: boolean;
  winnerDisplay: WinnerDisplay | undefined;
  isRecentlyRevealed: boolean;
  onSelect: (categoryId: string) => void;
}

export function TreeOrnament({
  slotIndex,
  category,
  nomineeCount,
  hasVoted,
  winnerDisplay,
  isRecentlyRevealed,
  onSelect,
}: TreeOrnamentProps) {
  if (!category) {
    return (
      <div
        className="flex flex-col items-center opacity-50"
        aria-label={`Esfera ${slotIndex + 1} disponible`}
      >
        <div className="flex h-[58px] w-[58px] flex-col items-center justify-center rounded-full border border-dashed border-gold-500/40 bg-white/40 backdrop-blur-sm sm:h-24 sm:w-24 md:h-[108px] md:w-[108px]">
          <span className="text-[9px] font-semibold uppercase tracking-widest text-taupe-600 sm:text-[10px]">
            #{slotIndex + 1}
          </span>
        </div>
      </div>
    );
  }

  const isRevealed = category.isRevealed && Boolean(winnerDisplay);

  return (
    <div className="flex flex-col items-center">
      {/* Ornament metallic cap & hook */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <div className="h-1.5 w-0.5 bg-gradient-to-b from-gold-500/40 to-gold-600 sm:h-2.5" />
        <div className="h-1.5 w-3.5 rounded-t-sm border border-gold-600/60 bg-gold-metallic shadow-sm sm:h-2 sm:w-5 sm:rounded-t-md" />
      </div>

      {/* Main Interactive Sphere with smooth random-rotation transition */}
      <AnimatePresence mode="wait">
        <motion.button
          key={`${slotIndex}-${category.id}`}
          type="button"
          initial={{ opacity: 0, scale: 0.78, rotateY: -25 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          exit={{ opacity: 0, scale: 0.78, rotateY: 25 }}
          whileHover={{ scale: 1.09, y: -3 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          onClick={() => {
            onSelect(category.id);
          }}
          aria-label={
            isRevealed && winnerDisplay
              ? `${category.name} — Ganador: ${winnerDisplay.winnerName}`
              : `${category.name} — ${hasVoted ? 'Ya votaste' : `${nomineeCount} opciones`}`
          }
          className={cn(
            'group relative -mt-0.5 flex h-[60px] w-[60px] shrink-0 flex-col items-center justify-center rounded-full p-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-600 focus-visible:ring-offset-2 focus-visible:ring-offset-sand-50 sm:h-24 sm:w-24 sm:p-2 md:h-[110px] md:w-[110px]',
            isRevealed
              ? 'border-2 border-gold-500 bg-white shadow-gold-glow'
              : hasVoted
                ? 'border-2 border-palm-500/80 bg-gradient-to-br from-sand-50 via-gold-300/40 to-sand-100 shadow-gala'
                : 'border border-gold-500/75 bg-gradient-to-br from-gold-300/90 via-gold-500/85 to-gold-600 text-espresso-900 shadow-gold-subtle'
          )}
        >
          {/* Optional subtle background category photo */}
          {!isRevealed && category.photoUrl ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            >
              <img
                src={category.photoUrl}
                alt=""
                className="h-full w-full object-cover opacity-25 transition-opacity group-hover:opacity-35"
              />
            </span>
          ) : null}

          {/* Recently revealed expanding starburst halo */}
          {isRecentlyRevealed ? (
            <motion.span
              initial={{ scale: 0.8, opacity: 0.9 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 1.2, repeat: 2, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-gold-500"
            />
          ) : null}

          {/* Animated specular shimmer */}
          {!isRevealed && !hasVoted ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            >
              <span className="absolute inset-0 -translate-x-full bg-gold-shimmer animate-shimmer" />
            </span>
          ) : null}

          {/* Status Stamp */}
          {isRevealed ? (
            <span className="absolute -right-1 -top-1 z-20 flex h-4 w-4 items-center justify-center rounded-full border border-sand-50 bg-gold-500 text-espresso-900 shadow-md sm:h-6 sm:w-6 sm:border-2">
              <Crown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            </span>
          ) : hasVoted ? (
            <span
              title="Voto confirmado"
              className="absolute -right-1 -top-1 z-20 flex h-4 w-4 items-center justify-center rounded-full border border-sand-50 bg-palm-500 text-sand-50 shadow-md sm:h-6 sm:w-6 sm:border-2"
            >
              <Check className="h-2.5 w-2.5 stroke-[3] sm:h-3 sm:w-3" />
            </span>
          ) : (
            <span className="absolute -left-0.5 -top-0.5 z-20 hidden h-5 w-5 items-center justify-center rounded-full border border-gold-500/50 bg-sand-50/95 text-[9px] font-bold text-espresso-900 shadow-sm sm:flex">
              {category.position}
            </span>
          )}

          {/* Sphere Interior Content */}
          {isRevealed && winnerDisplay ? (
            <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full">
              {winnerDisplay.winnerPhotoUrl ? (
                <img
                  src={winnerDisplay.winnerPhotoUrl}
                  alt={winnerDisplay.winnerName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-gold-300/60 to-sand-100 font-display text-xs font-bold text-espresso-900 sm:text-lg">
                  {getInitials(winnerDisplay.winnerName)}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso-900/90 via-espresso-900/65 to-transparent px-1 pb-1 pt-3 sm:px-1.5 sm:pb-1.5 sm:pt-4">
                <p className="truncate text-[8px] font-bold leading-tight text-sand-50 sm:text-[10px]">
                  {winnerDisplay.winnerName}
                </p>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center justify-center px-0.5 sm:px-1">
              <Sparkles
                className={cn(
                  'mb-0.5 hidden h-3 w-3 transition-transform duration-300 group-hover:rotate-12 sm:block',
                  hasVoted ? 'text-palm-500' : 'text-espresso-900/80'
                )}
              />
              <span className="line-clamp-3 font-display text-[8.5px] font-bold leading-[1.15] text-espresso-900 sm:text-[11px] md:text-xs">
                {category.name}
              </span>
              <span
                className={cn(
                  'mt-0.5 hidden items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-semibold sm:inline-flex',
                  hasVoted
                    ? 'bg-palm-500/15 text-palm-500'
                    : 'bg-sand-50/75 text-espresso-900/90'
                )}
              >
                {hasVoted ? (
                  'Votado'
                ) : (
                  <>
                    <Users className="h-2.5 w-2.5" />
                    {nomineeCount}
                  </>
                )}
              </span>
            </div>
          )}
        </motion.button>
      </AnimatePresence>

      {/* External Category Ribbon for Revealed Ornaments on tablet/desktop */}
      {isRevealed ? (
        <span className="mt-1 hidden max-w-[112px] truncate rounded-full border border-gold-500/40 bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-espresso-900 shadow-sm backdrop-blur-sm sm:inline-block">
          {category.name}
        </span>
      ) : null}
    </div>
  );
}

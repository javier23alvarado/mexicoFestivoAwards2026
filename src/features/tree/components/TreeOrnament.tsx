import { AnimatePresence, motion } from 'framer-motion';
import { Check, Crown, Sparkles, Users } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import type { Category, TreePosition, WinnerDisplay } from '@/types/awards.types';

interface TreeOrnamentProps {
  position: TreePosition;
  category: Category | undefined;
  nomineeCount: number;
  hasVoted: boolean;
  winnerDisplay: WinnerDisplay | undefined;
  isRecentlyRevealed: boolean;
  onSelect: (categoryId: string) => void;
}

export function TreeOrnament({
  position,
  category,
  nomineeCount,
  hasVoted,
  winnerDisplay,
  isRecentlyRevealed,
  onSelect,
}: TreeOrnamentProps) {
  // Placeholder ornament when fewer than 10 categories are configured
  if (!category) {
    return (
      <div
        className="flex flex-col items-center gap-2 opacity-60"
        aria-label={`Esfera ${position} disponible`}
      >
        <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border border-dashed border-gold-500/40 bg-white/40 backdrop-blur-sm sm:h-28 sm:w-28">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-taupe-600">
            Esfera {position}
          </span>
          <span className="mt-1 text-[11px] text-taupe-600/80">Próximamente</span>
        </div>
      </div>
    );
  }

  const isRevealed = category.isRevealed && Boolean(winnerDisplay);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.82, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 20,
        delay: position * 0.045,
      }}
      className="flex flex-col items-center"
    >
      {/* Ornament metallic cap & hook */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <div className="h-3 w-0.5 bg-gradient-to-b from-gold-500/40 to-gold-600" />
        <div className="h-2.5 w-6 rounded-t-md border border-gold-600/60 bg-gold-metallic shadow-sm" />
      </div>

      {/* Main Interactive Sphere */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.07, y: -3 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
        onClick={() => {
          onSelect(category.id);
        }}
        aria-label={
          isRevealed && winnerDisplay
            ? `${category.name} — Ganador: ${winnerDisplay.winner.name}`
            : `${category.name} — ${hasVoted ? 'Ya votaste' : `${nomineeCount} nominados`}`
        }
        className={cn(
          'group relative -mt-0.5 flex h-28 w-28 flex-col items-center justify-center rounded-full p-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-600 focus-visible:ring-offset-4 focus-visible:ring-offset-sand-50 sm:h-32 sm:w-32',
          isRevealed
            ? 'border-2 border-gold-500 bg-white shadow-gold-glow'
            : hasVoted
              ? 'border-2 border-palm-500/70 bg-gradient-to-br from-sand-50 via-gold-300/35 to-sand-100 shadow-gala'
              : 'border border-gold-500/70 bg-gradient-to-br from-gold-300/80 via-gold-500/85 to-gold-600 text-espresso-900 shadow-gold-subtle'
        )}
      >
        {/* Recently revealed expanding starburst halo */}
        <AnimatePresence>
          {isRecentlyRevealed ? (
            <motion.span
              initial={{ scale: 0.8, opacity: 0.9 }}
              animate={{ scale: 1.55, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, repeat: 2, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-gold-500"
            />
          ) : null}
        </AnimatePresence>

        {/* Animated specular shimmer for open unvoted ornaments */}
        {!isRevealed && !hasVoted ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          >
            <span className="absolute inset-0 -translate-x-full bg-gold-shimmer animate-shimmer" />
          </span>
        ) : null}

        {/* Top-right Status Stamp */}
        {isRevealed ? (
          <span className="absolute -right-1 -top-1 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 border-sand-50 bg-gold-500 text-espresso-900 shadow-md">
            <Crown className="h-3.5 w-3.5" />
          </span>
        ) : hasVoted ? (
          <span
            title="Voto confirmado"
            className="absolute -right-1 -top-1 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 border-sand-50 bg-palm-500 text-sand-50 shadow-md"
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
        ) : null}

        {/* Sphere Interior Content */}
        <AnimatePresence mode="wait">
          {isRevealed && winnerDisplay ? (
            <motion.div
              key="revealed-content"
              initial={{ scale: 0.65, opacity: 0, rotateY: 90 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full"
            >
              {winnerDisplay.winner.photoUrl ? (
                <img
                  src={winnerDisplay.winner.photoUrl}
                  alt={winnerDisplay.winner.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-gold-300/40 font-display text-xl font-bold text-espresso-900">
                  {getInitials(winnerDisplay.winner.name)}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso-900/90 via-espresso-900/65 to-transparent px-2 pb-2 pt-5">
                <p className="truncate text-[11px] font-bold leading-tight text-sand-50">
                  {winnerDisplay.winner.name}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="open-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative z-10 flex flex-col items-center justify-center px-1.5"
            >
              <Sparkles
                className={cn(
                  'mb-1 h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12',
                  hasVoted ? 'text-palm-500' : 'text-espresso-900/80'
                )}
              />
              <span className="line-clamp-2 font-display text-xs font-bold leading-tight text-espresso-900 sm:text-[13px]">
                {category.name}
              </span>
              <span
                className={cn(
                  'mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                  hasVoted
                    ? 'bg-palm-500/15 text-palm-500'
                    : 'bg-sand-50/70 text-espresso-900/90'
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
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* External Category Ribbon for Revealed Ornaments */}
      {isRevealed ? (
        <span className="mt-2 max-w-[132px] truncate rounded-full border border-gold-500/40 bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-espresso-900 shadow-sm backdrop-blur-sm">
          {category.name}
        </span>
      ) : null}
    </motion.div>
  );
}

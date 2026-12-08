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
  if (!category) {
    return (
      <div
        className="flex flex-col items-center gap-1.5 opacity-55"
        aria-label={`Esfera ${position} disponible`}
      >
        <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border border-dashed border-gold-500/40 bg-white/40 backdrop-blur-sm sm:h-[104px] sm:w-[104px]">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-taupe-600">
            #{position}
          </span>
          <span className="mt-0.5 text-[10px] text-taupe-600/80">Próximamente</span>
        </div>
      </div>
    );
  }

  const isRevealed = category.isRevealed && Boolean(winnerDisplay);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.82, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 270,
        damping: 22,
        delay: Math.min(position * 0.025, 0.45),
      }}
      className="flex flex-col items-center"
    >
      {/* Ornament metallic cap & hook */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <div className="h-2.5 w-0.5 bg-gradient-to-b from-gold-500/40 to-gold-600" />
        <div className="h-2 w-5 rounded-t-md border border-gold-600/60 bg-gold-metallic shadow-sm" />
      </div>

      {/* Main Interactive Sphere */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.08, y: -3 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
        onClick={() => {
          onSelect(category.id);
        }}
        aria-label={
          isRevealed && winnerDisplay
            ? `${category.name} — Ganador: ${winnerDisplay.winnerName}`
            : `${category.name} — ${hasVoted ? 'Ya votaste' : 'Toca para votar'}`
        }
        className={cn(
          'group relative -mt-0.5 flex h-24 w-24 flex-col items-center justify-center rounded-full p-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-600 focus-visible:ring-offset-4 focus-visible:ring-offset-sand-50 sm:h-[108px] sm:w-[108px]',
          isRevealed
            ? 'border-2 border-gold-500 bg-white shadow-gold-glow'
            : hasVoted
              ? 'border-2 border-palm-500/75 bg-gradient-to-br from-sand-50 via-gold-300/35 to-sand-100 shadow-gala'
              : 'border border-gold-500/70 bg-gradient-to-br from-gold-300/85 via-gold-500/85 to-gold-600 text-espresso-900 shadow-gold-subtle'
        )}
      >
        {/* Optional subtle background category photo for unrevealed spheres */}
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
          <span className="absolute -right-1 -top-1 z-20 flex h-6 w-6 items-center justify-center rounded-full border-2 border-sand-50 bg-gold-500 text-espresso-900 shadow-md">
            <Crown className="h-3 w-3" />
          </span>
        ) : hasVoted ? (
          <span
            title="Voto confirmado"
            className="absolute -right-1 -top-1 z-20 flex h-6 w-6 items-center justify-center rounded-full border-2 border-sand-50 bg-palm-500 text-sand-50 shadow-md"
          >
            <Check className="h-3 w-3 stroke-[3]" />
          </span>
        ) : (
          <span className="absolute -left-0.5 -top-0.5 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-gold-500/50 bg-sand-50/95 text-[9px] font-bold text-espresso-900 shadow-sm">
            {position}
          </span>
        )}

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
              {winnerDisplay.winnerPhotoUrl ? (
                <img
                  src={winnerDisplay.winnerPhotoUrl}
                  alt={winnerDisplay.winnerName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-gold-300/60 to-sand-100 font-display text-lg font-bold text-espresso-900">
                  {getInitials(winnerDisplay.winnerName)}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso-900/90 via-espresso-900/65 to-transparent px-1.5 pb-1.5 pt-4">
                <p className="truncate text-[10px] font-bold leading-tight text-sand-50">
                  {winnerDisplay.winnerName}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="open-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative z-10 flex flex-col items-center justify-center px-1"
            >
              <Sparkles
                className={cn(
                  'mb-0.5 h-3 w-3 transition-transform duration-300 group-hover:rotate-12',
                  hasVoted ? 'text-palm-500' : 'text-espresso-900/80'
                )}
              />
              <span className="line-clamp-3 font-display text-[11px] font-bold leading-tight text-espresso-900 sm:text-xs">
                {category.name}
              </span>
              <span
                className={cn(
                  'mt-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-semibold',
                  hasVoted
                    ? 'bg-palm-500/15 text-palm-500'
                    : 'bg-sand-50/75 text-espresso-900/90'
                )}
              >
                {hasVoted ? (
                  'Votado'
                ) : nomineeCount > 0 ? (
                  <>
                    <Users className="h-2.5 w-2.5" />
                    {nomineeCount}
                  </>
                ) : (
                  'Votar'
                )}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* External Category Ribbon for Revealed Ornaments */}
      {isRevealed ? (
        <span className="mt-1.5 max-w-[116px] truncate rounded-full border border-gold-500/40 bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-espresso-900 shadow-sm backdrop-blur-sm">
          {category.name}
        </span>
      ) : null}
    </motion.div>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { Award, Lock, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn, formatPercentage, getInitials } from '@/lib/utils';
import type { Category, TreePosition, WinnerDisplay } from '@/types/awards.types';

interface HonorRollCardProps {
  position: TreePosition;
  category: Category | undefined;
  winnerDisplay: WinnerDisplay | undefined;
  isHighlighted: boolean;
  onInspect: (categoryId: string) => void;
}

export function HonorRollCard({
  position,
  category,
  winnerDisplay,
  isHighlighted,
  onInspect,
}: HonorRollCardProps) {
  const isRevealed = Boolean(category?.isRevealed && winnerDisplay);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: (position - 1) * 0.03 }}
      className={cn(
        'relative overflow-hidden rounded-3xl border transition-all duration-300',
        isRevealed
          ? 'glass-card border-gold-500/65 shadow-gold-subtle'
          : 'border-sand-200 bg-gradient-to-br from-white/80 via-sand-50/90 to-sand-100/80 backdrop-blur-md',
        isHighlighted && 'ring-2 ring-gold-500 shadow-gold-glow'
      )}
    >
      <AnimatePresence mode="wait">
        {isRevealed && category && winnerDisplay ? (
          <motion.div
            key="revealed-card"
            initial={{ opacity: 0, scale: 0.92, rotateX: -18 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            className="flex h-full flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="gold">
                  <Sparkles className="h-3 w-3 text-gold-600" />
                  Ganador #{position}
                </Badge>
                <span className="inline-flex items-center gap-1 rounded-full bg-gold-300/40 px-2.5 py-0.5 text-xs font-bold text-espresso-900">
                  <Award className="h-3.5 w-3.5 text-gold-600" />
                  {formatPercentage(winnerDisplay.percentage)}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <div className="relative shrink-0">
                  <div className="absolute -inset-1 rounded-2xl bg-gold-metallic opacity-40 blur-sm" />
                  {winnerDisplay.winner.photoUrl ? (
                    <img
                      src={winnerDisplay.winner.photoUrl}
                      alt={winnerDisplay.winner.name}
                      className="relative h-16 w-16 rounded-2xl border-2 border-gold-500 object-cover"
                    />
                  ) : (
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-gold-500 bg-gold-300/40 font-display text-lg font-bold text-espresso-900">
                      {getInitials(winnerDisplay.winner.name)}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-taupe-600">
                    {category.name}
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-lg font-bold text-espresso-900">
                    {winnerDisplay.winner.name}
                  </h3>
                  {winnerDisplay.winner.subtitle ? (
                    <p className="mt-0.5 line-clamp-1 text-xs text-taupe-600">
                      {winnerDisplay.winner.subtitle}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-sand-200/80 pt-3">
              <span className="text-[11px] font-medium text-taupe-600">
                Resultado oficial certificado
              </span>
              <button
                type="button"
                onClick={() => {
                  onInspect(category.id);
                }}
                className="text-xs font-semibold text-gold-600 transition-colors hover:text-espresso-900"
              >
                Ver detalle
              </button>
            </div>
          </motion.div>
        ) : (
          /* Sealed / Encrypted Gold Envelope Aesthetic */
          <motion.div
            key="sealed-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative flex h-full min-h-[178px] flex-col justify-between p-5"
          >
            {/* Subtle diagonal gold envelope fold accents */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold-300/25 blur-xl"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-taupe-600">
                Categoría {String(position).padStart(2, '0')}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-500/40 bg-gold-300/30 text-gold-600 shadow-inner">
                <Lock className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="my-3">
              <h3 className="font-display text-base font-semibold text-espresso-900">
                {category ? category.name : `Categoría #${position}`}
              </h3>
              <p className="mt-1 text-xs text-taupe-600">
                Resultado encriptado · Por revelar en vivo
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-sand-200/70 pt-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-taupe-600">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-500/70" />
                Sobre dorado sellado
              </span>
              {category && category.isOpen ? (
                <button
                  type="button"
                  onClick={() => {
                    onInspect(category.id);
                  }}
                  className="text-xs font-semibold text-gold-600 transition-colors hover:text-espresso-900"
                >
                  Votar ahora →
                </button>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

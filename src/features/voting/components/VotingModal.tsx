import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useUiStore } from '@/stores/useUiStore';
import { useCastVote } from '../hooks/useCastVote';
import { castVoteSchema } from '../schemas/voting.schemas';
import { cn, formatPercentage, getInitials } from '@/lib/utils';
import type { Category, Nominee, Vote, WinnerDisplay } from '@/types/awards.types';

interface VotingModalProps {
  categories: Category[];
  nomineesByCategory: Map<string, Nominee[]>;
  voterId: string;
  votesByCategoryId: Map<string, Vote>;
  winnersByCategoryId: Map<string, WinnerDisplay>;
}

export function VotingModal({
  categories,
  nomineesByCategory,
  voterId,
  votesByCategoryId,
  winnersByCategoryId,
}: VotingModalProps) {
  const activeVotingCategoryId = useUiStore((s) => s.activeVotingCategoryId);
  const openVotingModal = useUiStore((s) => s.openVotingModal);
  const closeVotingModal = useUiStore((s) => s.closeVotingModal);
  const { mutateAsync: castVote, isPending } = useCastVote();

  const [selectedNomineeId, setSelectedNomineeId] = useState<string | null>(null);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isOpen = Boolean(activeVotingCategoryId) && categories.length > 0;

  const currentIndex = activeVotingCategoryId
    ? Math.max(
        0,
        categories.findIndex((c) => c.id === activeVotingCategoryId)
      )
    : 0;

  const category = categories[currentIndex] ?? null;
  const nominees = category ? (nomineesByCategory.get(category.id) ?? []) : [];
  const existingVote = category ? votesByCategoryId.get(category.id) : undefined;
  const winnerDisplay = category ? winnersByCategoryId.get(category.id) : undefined;

  useEffect(() => {
    setSelectedNomineeId(existingVote?.nomineeId ?? null);
    setValidationError(null);
  }, [activeVotingCategoryId, existingVote]);

  if (!isOpen || !category) return null;

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < categories.length - 1;
  const votedCount = votesByCategoryId.size;
  const progressPercent =
    categories.length > 0 ? Math.round(((currentIndex + 1) / categories.length) * 100) : 0;

  const goToIndex = (targetIndex: number) => {
    const targetCategory = categories[targetIndex];
    if (!targetCategory) return;
    setSlideDirection(targetIndex >= currentIndex ? 1 : -1);
    openVotingModal(targetCategory.id);
  };

  const handlePrev = () => {
    if (hasPrev) {
      goToIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      goToIndex(currentIndex + 1);
    }
  };

  const selectedNominee = nominees.find((n) => n.id === selectedNomineeId) ?? null;

  const handleVoteClick = async () => {
    setValidationError(null);

    const parsed = castVoteSchema.safeParse({
      categoryId: category.id,
      nomineeId: selectedNomineeId ?? '',
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Selecciona una opción para votar.');
      return;
    }

    try {
      await castVote({
        categoryId: parsed.data.categoryId,
        nomineeId: parsed.data.nomineeId,
        voterId,
      });

      // Auto-advance smoothly to the next category in the carousel
      if (hasNext) {
        window.setTimeout(() => {
          setSlideDirection(1);
          const nextCat = categories[currentIndex + 1];
          if (nextCat) {
            openVotingModal(nextCat.id);
          }
        }, 450);
      }
    } catch {
      // Error toast already handled by useCastVote
    }
  };

  const confirmedNominee = existingVote
    ? (nominees.find((n) => n.id === existingVote.nomineeId) ?? null)
    : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeVotingModal}
      title={`${category.position}. ${category.name}`}
      subtitle={`Categoría ${currentIndex + 1} de ${categories.length} · ${votedCount} votadas`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Carousel Progress Bar & Quick Step Selector */}
        <div className="space-y-2.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-sand-100">
            <motion.div
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 26 }}
              className="h-full rounded-full bg-gold-metallic"
            />
          </div>

          {/* Horizontal scrollable numbered dots for jumping across the 23 categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat, idx) => {
              const isCurrent = idx === currentIndex;
              const isCatVoted = votesByCategoryId.has(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    goToIndex(idx);
                  }}
                  title={`${cat.position}. ${cat.name}`}
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-all',
                    isCurrent
                      ? 'bg-gold-600 text-sand-50 ring-2 ring-gold-500/40 shadow-sm'
                      : isCatVoted
                        ? 'bg-palm-500/20 text-palm-500 border border-palm-500/40'
                        : 'bg-sand-100 text-taupe-600 hover:bg-sand-200/80'
                  )}
                >
                  {isCatVoted && !isCurrent ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : cat.position}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Carousel Slide Body */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={category.id}
            initial={{ opacity: 0, x: slideDirection * 32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: slideDirection * -32 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="space-y-4"
          >
            {category.description ? (
              <p className="text-sm text-taupe-600">{category.description}</p>
            ) : null}

            {/* Case 1: Category Revealed */}
            {category.isRevealed && winnerDisplay ? (
              <div className="flex flex-col items-center rounded-3xl border border-gold-500/40 bg-white/80 py-6 px-4 text-center">
                <Badge variant="gold" className="mb-3">
                  <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                  Ganador Oficial 2026
                </Badge>

                <div className="relative mb-4">
                  <div className="absolute -inset-2 rounded-full bg-gold-metallic opacity-35 blur-lg" />
                  {winnerDisplay.winnerPhotoUrl ? (
                    <img
                      src={winnerDisplay.winnerPhotoUrl}
                      alt={winnerDisplay.winnerName}
                      className="relative h-28 w-28 rounded-full border-4 border-gold-500 object-cover shadow-gold-glow"
                    />
                  ) : (
                    <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-gold-500 bg-gold-300/40 font-display text-2xl font-bold text-espresso-900 shadow-gold-glow">
                      {getInitials(winnerDisplay.winnerName)}
                    </div>
                  )}
                </div>

                <h3 className="font-display text-2xl font-bold text-espresso-900">
                  {winnerDisplay.winnerName}
                </h3>
                {winnerDisplay.winnerSubtitle ? (
                  <p className="mt-1 text-sm text-taupe-600">{winnerDisplay.winnerSubtitle}</p>
                ) : null}

                <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-gold-500/40 bg-gold-300/25 px-4 py-2">
                  <Award className="h-4 w-4 text-gold-600" />
                  <span className="text-sm font-semibold text-espresso-900">
                    {formatPercentage(winnerDisplay.percentage)} de los votos
                  </span>
                </div>
              </div>
            ) : !category.isOpen ? (
              /* Case 2: Category Closed */
              <div className="flex flex-col items-center rounded-3xl border border-sand-200 bg-white/75 py-8 px-4 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sand-100 text-taupe-600">
                  <Lock className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-espresso-900">
                  Votación cerrada
                </h3>
                <p className="mt-1 max-w-sm text-xs text-taupe-600">
                  Esta categoría ya no recibe más votos. Puedes avanzar a la siguiente categoría.
                </p>
              </div>
            ) : existingVote ? (
              /* Case 3: Already Voted in This Category */
              <div className="flex flex-col items-center rounded-3xl border border-palm-500/35 bg-white/85 py-6 px-4 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-palm-500/15 text-palm-500 ring-8 ring-palm-500/10">
                  <UserCheck className="h-7 w-7" />
                </div>
                <Badge variant="palm" className="mb-2">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Voto registrado
                </Badge>
                <h3 className="font-display text-xl font-bold text-espresso-900">
                  ¡Ya votaste en esta categoría!
                </h3>
                {confirmedNominee ? (
                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-palm-500/30 bg-sand-50/90 px-4 py-3">
                    {confirmedNominee.photoUrl ? (
                      <img
                        src={confirmedNominee.photoUrl}
                        alt={confirmedNominee.name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-300/40 font-display text-base font-bold text-espresso-900">
                        {getInitials(confirmedNominee.name)}
                      </div>
                    )}
                    <div className="text-left">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-taupe-600">
                        Tu voto
                      </p>
                      <p className="font-display text-base font-semibold text-espresso-900">
                        {confirmedNominee.name}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : nominees.length === 0 ? (
              /* Case 4: No Options Registered Yet by Admin (Closed Voting) */
              <div className="rounded-3xl border border-dashed border-sand-200 bg-white/70 py-10 px-4 text-center">
                <p className="font-display text-lg font-semibold text-espresso-900">
                  Opciones próximamente
                </p>
                <p className="mt-1 text-xs text-taupe-600">
                  El administrador aún está registrando las opciones para esta categoría. Avanza a
                  la siguiente categoría del carrusel.
                </p>
              </div>
            ) : (
              /* Case 5: Closed Options Grid (Admin-Registered Nominees + Photos) */
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-taupe-600">
                  Selecciona tu favorito ({nominees.length}{' '}
                  {nominees.length === 1 ? 'opción' : 'opciones'})
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {nominees.map((nominee, idx) => {
                    const isSelected = selectedNomineeId === nominee.id;
                    return (
                      <button
                        key={nominee.id}
                        type="button"
                        onClick={() => {
                          setSelectedNomineeId(nominee.id);
                          setValidationError(null);
                        }}
                        className={cn(
                          'group relative flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all duration-200',
                          isSelected
                            ? 'border-gold-500 bg-gold-300/25 shadow-gold-subtle'
                            : 'border-sand-200 bg-white/85 hover:border-gold-500/55 hover:bg-white'
                        )}
                      >
                        {isSelected ? (
                          <motion.div
                            layoutId="carousel-selected-ring"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-gold-500"
                          />
                        ) : null}

                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100">
                          {nominee.photoUrl ? (
                            <img
                              src={nominee.photoUrl}
                              alt={nominee.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold-300/45 to-sand-100 font-display text-lg font-bold text-espresso-900">
                              {getInitials(nominee.name)}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-600">
                            Opción {idx + 1}
                          </span>
                          <p className="truncate font-display text-base font-bold text-espresso-900">
                            {nominee.name}
                          </p>
                          {nominee.subtitle ? (
                            <p className="mt-0.5 line-clamp-2 text-xs text-taupe-600">
                              {nominee.subtitle}
                            </p>
                          ) : null}
                        </div>

                        <div
                          className={cn(
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                            isSelected
                              ? 'border-gold-600 bg-gold-500 text-espresso-900'
                              : 'border-sand-200 bg-sand-50'
                          )}
                        >
                          {isSelected ? <CheckCircle2 className="h-4 w-4" /> : null}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {validationError ? (
                  <p className="text-center text-xs font-medium text-red-700" role="alert">
                    {validationError}
                  </p>
                ) : null}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Carousel Footer Navigation & Vote CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-sand-200 pt-4">
          <Button
            variant="secondary"
            size="sm"
            disabled={!hasPrev}
            leftIcon={<ChevronLeft className="h-4 w-4" />}
            onClick={handlePrev}
          >
            Anterior
          </Button>

          <div className="flex items-center gap-2">
            {!existingVote && category.isOpen && !category.isRevealed && nominees.length > 0 ? (
              <Button
                variant="primary"
                size="md"
                isLoading={isPending}
                disabled={!selectedNomineeId}
                onClick={handleVoteClick}
              >
                {selectedNominee
                  ? hasNext
                    ? `Votar por ${selectedNominee.name}`
                    : `Votar y finalizar`
                  : 'Votar'}
              </Button>
            ) : null}

            {hasNext ? (
              <Button
                variant={existingVote || nominees.length === 0 ? 'primary' : 'outline'}
                size="sm"
                rightIcon={<ChevronRight className="h-4 w-4" />}
                onClick={handleNext}
              >
                Siguiente
              </Button>
            ) : (
              <Button variant="palm" size="sm" onClick={closeVotingModal}>
                Terminar ({votedCount}/{categories.length})
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, PenLine, Sparkles, UserCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { useUiStore } from '@/stores/useUiStore';
import { useCastVote } from '../hooks/useCastVote';
import { castVoteSchema } from '../schemas/voting.schemas';
import { cn, formatPercentage, getInitials } from '@/lib/utils';
import type { Category, Nominee, Vote, WinnerDisplay } from '@/types/awards.types';

interface VotingModalProps {
  category: Category | null;
  nominees: Nominee[];
  voterId: string;
  existingVote: Vote | undefined;
  winnerDisplay: WinnerDisplay | undefined;
}

export function VotingModal({
  category,
  nominees,
  voterId,
  existingVote,
  winnerDisplay,
}: VotingModalProps) {
  const activeVotingCategoryId = useUiStore((s) => s.activeVotingCategoryId);
  const closeVotingModal = useUiStore((s) => s.closeVotingModal);
  const { mutateAsync: castVote, isPending } = useCastVote();

  const [selectedNomineeId, setSelectedNomineeId] = useState<string | null>(null);
  const [customNomineeName, setCustomNomineeName] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const isOpen = Boolean(activeVotingCategoryId && category);

  useEffect(() => {
    setSelectedNomineeId(existingVote?.customNomineeName ? null : (existingVote?.nomineeId ?? null));
    setCustomNomineeName(existingVote?.customNomineeName ?? '');
    setValidationError(null);
  }, [activeVotingCategoryId, existingVote]);

  if (!category) return null;

  const selectedNominee = nominees.find((n) => n.id === selectedNomineeId) ?? null;
  const allowCustomInput = category.allowCustomVote || nominees.length === 0;
  const trimmedCustom = customNomineeName.trim();
  const canSubmit = Boolean(selectedNomineeId) || trimmedCustom.length >= 2;

  const handleVoteClick = async () => {
    setValidationError(null);

    const parsed = castVoteSchema.safeParse({
      categoryId: category.id,
      nomineeId: selectedNomineeId ?? undefined,
      customNomineeName: selectedNomineeId ? undefined : trimmedCustom,
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Selección inválida.');
      return;
    }

    try {
      await castVote({
        categoryId: parsed.data.categoryId,
        nomineeId: parsed.data.nomineeId,
        customNomineeName: parsed.data.customNomineeName,
        voterId,
      });
    } catch {
      // Error toast already handled by useCastVote
    }
  };

  const confirmedChoiceName =
    existingVote?.customNomineeName ??
    nominees.find((n) => n.id === existingVote?.nomineeId)?.name ??
    null;
  const confirmedChoicePhoto =
    nominees.find((n) => n.id === existingVote?.nomineeId)?.photoUrl ?? null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeVotingModal}
      title={category.name}
      subtitle={category.description || `Categoría #${category.position} · MexicoFestivo Awards 2026`}
      maxWidthClass="max-w-2xl"
    >
      {/* Optional Category Cover Photo */}
      {category.photoUrl && !category.isRevealed ? (
        <div className="mb-5 overflow-hidden rounded-2xl border border-sand-200">
          <img
            src={category.photoUrl}
            alt={category.name}
            className="h-36 w-full object-cover sm:h-44"
          />
        </div>
      ) : null}

      {/* Revealed Category State */}
      {category.isRevealed && winnerDisplay ? (
        <div className="flex flex-col items-center py-4 text-center">
          <Badge variant="gold" className="mb-4">
            <Sparkles className="h-3.5 w-3.5 text-gold-600" />
            Ganador Oficial 2026
          </Badge>

          <div className="relative mb-5">
            <div className="absolute -inset-2 rounded-full bg-gold-metallic opacity-35 blur-lg" />
            {winnerDisplay.winnerPhotoUrl ? (
              <img
                src={winnerDisplay.winnerPhotoUrl}
                alt={winnerDisplay.winnerName}
                className="relative h-32 w-32 rounded-full border-4 border-gold-500 object-cover shadow-gold-glow"
              />
            ) : (
              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-4 border-gold-500 bg-gold-300/40 font-display text-3xl font-bold text-espresso-900 shadow-gold-glow">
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

          <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-gold-500/40 bg-gold-300/25 px-5 py-2.5">
            <Award className="h-5 w-5 text-gold-600" />
            <span className="text-sm font-semibold text-espresso-900">
              {formatPercentage(winnerDisplay.percentage)} de los votos
            </span>
          </div>

          <div className="mt-6">
            <Button variant="secondary" onClick={closeVotingModal}>
              Volver al Árbol
            </Button>
          </div>
        </div>
      ) : !category.isOpen ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sand-100 text-taupe-600">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="font-display text-xl font-semibold text-espresso-900">
            Votación cerrada
          </h3>
          <p className="mt-2 max-w-md text-sm text-taupe-600">
            Las urnas para esta categoría han cerrado. El resultado oficial se revelará en vivo muy
            pronto.
          </p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {existingVote ? (
            <motion.div
              key="stage-confirmed"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="flex flex-col items-center py-6 text-center"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-palm-500/15 text-palm-500 ring-8 ring-palm-500/10">
                <UserCheck className="h-8 w-8" />
              </div>

              <Badge variant="palm" className="mb-3">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Voto confirmado
              </Badge>

              <h3 className="font-display text-2xl font-bold text-espresso-900">
                ¡Gracias por votar!
              </h3>

              {confirmedChoiceName ? (
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-palm-500/30 bg-white/85 px-4 py-3">
                  {confirmedChoicePhoto ? (
                    <img
                      src={confirmedChoicePhoto}
                      alt={confirmedChoiceName}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-300/40 font-display text-base font-bold text-espresso-900">
                      {getInitials(confirmedChoiceName)}
                    </div>
                  )}
                  <div className="text-left">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-taupe-600">
                      Tu elección en {category.name}
                    </p>
                    <p className="font-display text-base font-semibold text-espresso-900">
                      {confirmedChoiceName}
                    </p>
                  </div>
                </div>
              ) : null}

              <p className="mt-4 max-w-md text-xs leading-relaxed text-taupe-600">
                Tu voto quedó registrado al instante. Continúa explorando las demás esferas del
                Árbol Navideño y espera la revelación en vivo.
              </p>

              <div className="mt-6">
                <Button variant="primary" onClick={closeVotingModal}>
                  Seguir votando en el Árbol
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="stage-select"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Registered Nominees Grid (String + Optional Photo) */}
              {nominees.length > 0 ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-taupe-600">
                    Elige un nominado
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {nominees.map((nominee) => {
                      const isSelected = selectedNomineeId === nominee.id;
                      return (
                        <button
                          key={nominee.id}
                          type="button"
                          onClick={() => {
                            setSelectedNomineeId(nominee.id);
                            setCustomNomineeName('');
                            setValidationError(null);
                          }}
                          className={cn(
                            'group relative flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all duration-200',
                            isSelected
                              ? 'border-gold-500 bg-gold-300/20 shadow-gold-subtle'
                              : 'border-sand-200 bg-white/80 hover:border-gold-500/50 hover:bg-white'
                          )}
                        >
                          {isSelected ? (
                            <motion.div
                              layoutId="selected-nominee-ring"
                              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                              className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-gold-500"
                            />
                          ) : null}

                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100">
                            {nominee.photoUrl ? (
                              <img
                                src={nominee.photoUrl}
                                alt={nominee.name}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold-300/45 to-sand-100 font-display text-base font-bold text-espresso-900">
                                {getInitials(nominee.name)}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-base font-semibold text-espresso-900">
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
                </div>
              ) : null}

              {/* Optional Open String Vote Input */}
              {allowCustomInput ? (
                <div className="rounded-2xl border border-sand-200 bg-white/75 p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-taupe-600">
                    <PenLine className="h-3.5 w-3.5 text-gold-600" />
                    <span>
                      {nominees.length > 0
                        ? 'O escribe tu propia propuesta (texto)'
                        : 'Escribe el nombre de tu favorito'}
                    </span>
                  </div>
                  <Input
                    placeholder="Ej. Nombre completo o momento nominado..."
                    maxLength={80}
                    value={customNomineeName}
                    onChange={(e) => {
                      setCustomNomineeName(e.target.value);
                      if (e.target.value.trim().length > 0) {
                        setSelectedNomineeId(null);
                      }
                      setValidationError(null);
                    }}
                  />
                </div>
              ) : null}

              {validationError ? (
                <p className="text-center text-xs font-medium text-red-700" role="alert">
                  {validationError}
                </p>
              ) : null}

              <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-sand-200 pt-4 sm:flex-row">
                <p className="text-xs text-taupe-600">
                  Votación abierta · Sin registro requerido (1 voto por categoría).
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  isLoading={isPending}
                  disabled={!canSubmit}
                  onClick={handleVoteClick}
                  className="w-full sm:w-auto"
                >
                  {selectedNominee
                    ? `Votar por ${selectedNominee.name}`
                    : trimmedCustom.length >= 2
                      ? `Votar por "${trimmedCustom}"`
                      : 'Emitir voto'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </Modal>
  );
}

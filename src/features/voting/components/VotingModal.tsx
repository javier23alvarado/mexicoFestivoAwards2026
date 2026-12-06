import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, Sparkles, UserCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUiStore } from '@/stores/useUiStore';
import { PhoneAuthFlow } from '@/features/auth/components/PhoneAuthFlow';
import { useCastVote } from '../hooks/useCastVote';
import { castVoteSchema } from '../schemas/voting.schemas';
import { cn, formatPercentage, getInitials } from '@/lib/utils';
import type { AuthUser, Category, Nominee, Vote, WinnerDisplay } from '@/types/awards.types';

interface VotingModalProps {
  category: Category | null;
  nominees: Nominee[];
  existingVote: Vote | undefined;
  winnerDisplay: WinnerDisplay | undefined;
}

type ModalStage = 'select' | 'auth' | 'confirmed';

export function VotingModal({
  category,
  nominees,
  existingVote,
  winnerDisplay,
}: VotingModalProps) {
  const activeVotingCategoryId = useUiStore((s) => s.activeVotingCategoryId);
  const closeVotingModal = useUiStore((s) => s.closeVotingModal);
  const user = useAuthStore((s) => s.user);
  const { mutateAsync: castVote, isPending } = useCastVote();

  const [selectedNomineeId, setSelectedNomineeId] = useState<string | null>(null);
  const [stage, setStage] = useState<ModalStage>('select');
  const [validationError, setValidationError] = useState<string | null>(null);

  const isOpen = Boolean(activeVotingCategoryId && category);

  useEffect(() => {
    setSelectedNomineeId(existingVote?.nomineeId ?? null);
    setStage(existingVote ? 'confirmed' : 'select');
    setValidationError(null);
  }, [activeVotingCategoryId, existingVote]);

  if (!category) return null;

  const selectedNominee = nominees.find((n) => n.id === selectedNomineeId) ?? null;

  const submitVoteForUser = async (targetUser: AuthUser, nomineeId: string) => {
    const parsed = castVoteSchema.safeParse({
      categoryId: category.id,
      nomineeId,
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Selección inválida.');
      return;
    }

    try {
      await castVote({
        categoryId: parsed.data.categoryId,
        nomineeId: parsed.data.nomineeId,
        voterUid: targetUser.uid,
        phoneNumber: targetUser.phoneNumber,
      });
      setStage('confirmed');
    } catch {
      // Error toast already shown by useCastVote
    }
  };

  const handleVoteClick = async () => {
    setValidationError(null);

    if (!selectedNomineeId) {
      setValidationError('Selecciona a tu nominado favorito antes de continuar.');
      return;
    }

    // Auth-on-Demand: require verified phone session
    if (!user || !user.phoneNumber) {
      setStage('auth');
      return;
    }

    await submitVoteForUser(user, selectedNomineeId);
  };

  const handlePhoneAuthenticated = async (authenticatedUser: AuthUser) => {
    if (!selectedNomineeId) {
      setStage('select');
      return;
    }
    await submitVoteForUser(authenticatedUser, selectedNomineeId);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeVotingModal}
      title={category.name}
      subtitle={category.description || `Esfera #${category.position} · MexicoFestivo Awards 2026`}
      maxWidthClass="max-w-2xl"
    >
      {/* Revealed Category State */}
      {category.isRevealed && winnerDisplay ? (
        <div className="flex flex-col items-center py-4 text-center">
          <Badge variant="gold" className="mb-4">
            <Sparkles className="h-3.5 w-3.5 text-gold-600" />
            Ganador Oficial 2026
          </Badge>

          <div className="relative mb-5">
            <div className="absolute -inset-2 rounded-full bg-gold-metallic opacity-35 blur-lg" />
            <img
              src={winnerDisplay.winner.photoUrl}
              alt={winnerDisplay.winner.name}
              className="relative h-32 w-32 rounded-full border-4 border-gold-500 object-cover shadow-gold-glow"
            />
          </div>

          <h3 className="font-display text-2xl font-bold text-espresso-900">
            {winnerDisplay.winner.name}
          </h3>
          {winnerDisplay.winner.subtitle ? (
            <p className="mt-1 text-sm text-taupe-600">{winnerDisplay.winner.subtitle}</p>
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
            Las urnas para esta categoría han cerrado. El resultado oficial se revelará en vivo
            muy pronto.
          </p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* Stage 1: Nominee Selection */}
          {stage === 'select' ? (
            <motion.div
              key="stage-select"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {nominees.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-sand-200 bg-white/60 py-10 text-center">
                  <p className="font-display text-lg text-espresso-900">
                    Próximamente conocerás a los nominados
                  </p>
                  <p className="mt-1 text-xs text-taupe-600">
                    El comité organizador aún está registrando a los participantes de esta categoría.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {nominees.map((nominee) => {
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

                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100">
                            {nominee.photoUrl ? (
                              <img
                                src={nominee.photoUrl}
                                alt={nominee.name}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-taupe-600">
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

                  {validationError ? (
                    <p className="text-center text-xs font-medium text-red-700" role="alert">
                      {validationError}
                    </p>
                  ) : null}

                  <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-sand-200 pt-4 sm:flex-row">
                    <p className="text-xs text-taupe-600">
                      {user?.phoneNumber
                        ? `Votarás como ${user.phoneMasked}`
                        : 'Al pulsar Votar te pediremos verificar tu celular vía SMS.'}
                    </p>
                    <Button
                      variant="primary"
                      size="lg"
                      isLoading={isPending}
                      disabled={!selectedNomineeId}
                      onClick={handleVoteClick}
                      className="w-full sm:w-auto"
                    >
                      {selectedNominee ? `Votar por ${selectedNominee.name}` : 'Votar'}
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          ) : stage === 'auth' ? (
            /* Stage 2: Inline Auth-on-Demand SMS Verification */
            <motion.div
              key="stage-auth"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              {selectedNominee ? (
                <div className="flex items-center gap-3 rounded-2xl border border-sand-200 bg-white/85 p-3">
                  <img
                    src={selectedNominee.photoUrl}
                    alt={selectedNominee.name}
                    className="h-11 w-11 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-taupe-600">
                      Tu voto pendiente
                    </p>
                    <p className="truncate font-display text-sm font-semibold text-espresso-900">
                      {selectedNominee.name}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStage('select');
                    }}
                  >
                    Cambiar
                  </Button>
                </div>
              ) : null}

              <PhoneAuthFlow
                heading="Verifica tu celular para registrar tu voto"
                description="Al confirmar tu código SMS tu voto se registrará automáticamente (1 voto por categoría)."
                submitLabel={isPending ? 'Registrando voto...' : 'Verificar y emitir voto'}
                onCancel={() => {
                  setStage('select');
                }}
                onAuthenticated={handlePhoneAuthenticated}
              />
            </motion.div>
          ) : (
            /* Stage 3: Confirmed / Already Voted */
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
                ¡Gracias por participar!
              </h3>

              {selectedNominee ? (
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-palm-500/30 bg-white/85 px-4 py-3">
                  <img
                    src={selectedNominee.photoUrl}
                    alt={selectedNominee.name}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div className="text-left">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-taupe-600">
                      Tu elección en {category.name}
                    </p>
                    <p className="font-display text-base font-semibold text-espresso-900">
                      {selectedNominee.name}
                    </p>
                  </div>
                </div>
              ) : null}

              <p className="mt-4 max-w-md text-xs leading-relaxed text-taupe-600">
                Cada número verificado cuenta con 1 voto único por categoría. Mantente atento al
                Árbol Navideño y al Cuadro de Honor para presenciar la revelación en vivo.
              </p>

              <div className="mt-6">
                <Button variant="primary" onClick={closeVotingModal}>
                  Seguir explorando el Árbol
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </Modal>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn, formatPercentage, getInitials } from '@/lib/utils';
import type { CategoryAnalytics } from '@/types/awards.types';

interface RevealConfirmationModalProps {
  analytics: CategoryAnalytics | null;
  onClose: () => void;
  isSubmitting: boolean;
  onConfirmReveal: (params: {
    categoryId: string;
    winnerId: string;
    winnerName: string;
    winnerPhotoUrl: string | null;
    winnerVoteCount: number;
    totalVotes: number;
  }) => Promise<void>;
}

export function RevealConfirmationModal({
  analytics,
  onClose,
  isSubmitting,
  onConfirmReveal,
}: RevealConfirmationModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedWinnerId, setSelectedWinnerId] = useState<string>('');
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    if (!analytics) return;
    setStep(1);
    setAcknowledged(false);
    const defaultLeader = analytics.leaders[0]?.id ?? analytics.tallies[0]?.id ?? '';
    setSelectedWinnerId(analytics.hasTie ? '' : defaultLeader);
  }, [analytics]);

  if (!analytics) return null;

  const { category, tallies, totalVotes, hasTie } = analytics;
  const chosenTally = tallies.find((t) => t.id === selectedWinnerId) ?? null;

  const handleFinalConfirm = async () => {
    if (!chosenTally) return;
    await onConfirmReveal({
      categoryId: category.id,
      winnerId: chosenTally.id,
      winnerName: chosenTally.name,
      winnerPhotoUrl: chosenTally.photoUrl,
      winnerVoteCount: chosenTally.votes,
      totalVotes,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(analytics)}
      onClose={onClose}
      title={`Liberar Ganador · ${category.name}`}
      subtitle={`Confirmación de doble paso (${step}/2) · ${totalVotes} votos contabilizados`}
      maxWidthClass="max-w-xl"
    >
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="reveal-step-1"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            className="space-y-4"
          >
            {tallies.length === 0 ? (
              <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-800">
                Esta categoría aún no tiene nominados ni votos registrados. Agrega nominados o espera
                votos antes de liberar un ganador.
              </div>
            ) : (
              <>
                {hasTie ? (
                  <div className="flex items-start gap-3 rounded-2xl border border-gold-600/50 bg-gold-300/35 p-4">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                    <div className="text-xs leading-relaxed text-espresso-900">
                      <p className="font-semibold">Empate técnico detectado</p>
                      <p className="mt-0.5 text-taupe-600">
                        Varios candidatos comparten el mayor número de votos. Selecciona manualmente
                        al ganador oficial para desempatar antes de continuar.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-sand-200 bg-white/80 p-4 text-xs text-taupe-600">
                    El ganador se calculó automáticamente con base en el conteo real de votos.
                    Verifica la tabla antes de pasar a la confirmación final.
                  </div>
                )}

                <div className="space-y-2.5">
                  {tallies.map((tally, index) => {
                    const isSelected = selectedWinnerId === tally.id;
                    const isLeader = analytics.leaders.some((l) => l.id === tally.id);

                    return (
                      <button
                        key={tally.id}
                        type="button"
                        onClick={() => {
                          setSelectedWinnerId(tally.id);
                        }}
                        className={cn(
                          'flex w-full items-center gap-3.5 rounded-2xl border p-3 text-left transition-all',
                          isSelected
                            ? 'border-gold-500 bg-gold-300/25 shadow-gold-subtle'
                            : 'border-sand-200 bg-white/80 hover:border-gold-500/45'
                        )}
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-sand-200 bg-sand-100">
                          {tally.photoUrl ? (
                            <img
                              src={tally.photoUrl}
                              alt={tally.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gold-300/30 font-display text-sm font-bold text-espresso-900">
                              {getInitials(tally.name)}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-display text-sm font-semibold text-espresso-900">
                              #{index + 1} · {tally.name}
                            </p>
                            {isLeader ? (
                              <Badge variant="gold">{hasTie ? 'Empate' : 'Líder'}</Badge>
                            ) : null}
                            {tally.isCustomEntry ? <Badge variant="sand">Texto libre</Badge> : null}
                          </div>
                          <p className="mt-0.5 text-xs text-taupe-600">
                            {tally.votes} {tally.votes === 1 ? 'voto' : 'votos'} ·{' '}
                            {formatPercentage(tally.percentage)}
                          </p>
                        </div>

                        <div
                          className={cn(
                            'flex h-6 w-6 items-center justify-center rounded-full border',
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
              </>
            )}

            <div className="flex items-center justify-end gap-2.5 border-t border-sand-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                disabled={!chosenTally}
                onClick={() => {
                  setStep(2);
                }}
              >
                Continuar al Paso 2
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="reveal-step-2"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="space-y-5"
          >
            {chosenTally ? (
              <div className="flex flex-col items-center rounded-3xl border border-gold-500/50 bg-gradient-to-b from-gold-300/30 to-white/90 p-6 text-center">
                <Badge variant="gold" className="mb-3">
                  <Sparkles className="h-3 w-3 text-gold-600" />
                  Confirmación Final de Gala
                </Badge>
                {chosenTally.photoUrl ? (
                  <img
                    src={chosenTally.photoUrl}
                    alt={chosenTally.name}
                    className="h-24 w-24 rounded-full border-4 border-gold-500 object-cover shadow-gold-subtle"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-gold-500 bg-gold-300/40 font-display text-2xl font-bold text-espresso-900 shadow-gold-subtle">
                    {getInitials(chosenTally.name)}
                  </div>
                )}
                <h3 className="mt-3 font-display text-2xl font-bold text-espresso-900">
                  {chosenTally.name}
                </h3>
                <p className="mt-1 text-sm text-taupe-600">
                  {chosenTally.votes} votos ({formatPercentage(chosenTally.percentage)}) de{' '}
                  {totalVotes} totales
                </p>
              </div>
            ) : null}

            <div className="rounded-2xl border border-sand-200 bg-white/85 p-4 text-xs leading-relaxed text-taupe-600">
              <p className="font-semibold text-espresso-900">Al confirmar esta acción:</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li>Se cerrarán definitivamente las votaciones de esta categoría (`isOpen: false`).</li>
                <li>La esfera del Árbol Navideño se transformará en vivo con el ganador.</li>
                <li>Se activará el confeti dorado y la tarjeta del Cuadro de Honor para todos los invitados.</li>
              </ul>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gold-500/40 bg-gold-300/15 p-3.5">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => {
                  setAcknowledged(e.target.checked);
                }}
                className="mt-0.5 h-4 w-4 rounded border-gold-500 text-gold-600 focus:ring-gold-500"
              />
              <span className="text-xs font-semibold text-espresso-900">
                Confirmo que el resultado es oficial y deseo liberar al ganador en vivo ahora.
              </span>
            </label>

            <div className="flex items-center justify-between gap-2.5 border-t border-sand-200 pt-4">
              <Button
                variant="ghost"
                onClick={() => {
                  setStep(1);
                }}
              >
                Volver
              </Button>
              <Button
                variant="primary"
                disabled={!acknowledged}
                isLoading={isSubmitting}
                leftIcon={<Award className="h-4 w-4" />}
                onClick={handleFinalConfirm}
              >
                Liberar Ganador en Vivo
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}

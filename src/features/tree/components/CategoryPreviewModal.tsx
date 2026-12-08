import { Award, CheckCircle2, Eye, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useUiStore } from '@/stores/useUiStore';
import { formatPercentage, getInitials } from '@/lib/utils';
import type { Category, Nominee, Vote, WinnerDisplay } from '@/types/awards.types';

interface CategoryPreviewModalProps {
  category: Category | null;
  nominees: Nominee[];
  existingVote: Vote | undefined;
  winnerDisplay: WinnerDisplay | undefined;
}

/**
 * Read-only modal triggered when tapping an ornament on the Christmas Tree or a card
 * in the Honor Roll. Displays the category options (and photos) without voting controls —
 * actual voting happens exclusively through the main `VOTAR` carousel button.
 */
export function CategoryPreviewModal({
  category,
  nominees,
  existingVote,
  winnerDisplay,
}: CategoryPreviewModalProps) {
  const previewCategoryId = useUiStore((s) => s.previewCategoryId);
  const closePreviewModal = useUiStore((s) => s.closePreviewModal);

  const isOpen = Boolean(previewCategoryId && category);
  if (!isOpen || !category) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={closePreviewModal}
      title={`${category.position}. ${category.name}`}
      subtitle={category.description || 'Vista previa de opciones registradas'}
      maxWidthClass="max-w-xl"
    >
      {category.isRevealed && winnerDisplay ? (
        <div className="flex flex-col items-center py-4 text-center">
          <Badge variant="gold" className="mb-4">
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
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-gold-500 bg-gold-300/40 font-display text-3xl font-bold text-espresso-900 shadow-gold-glow">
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
            <Button variant="secondary" onClick={closePreviewModal}>
              Cerrar
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="sand">
              <Eye className="h-3 w-3" />
              Solo consulta · {nominees.length}{' '}
              {nominees.length === 1 ? 'opción' : 'opciones'}
            </Badge>
            {existingVote ? (
              <Badge variant="palm">
                <CheckCircle2 className="h-3 w-3" />
                Ya votaste aquí
              </Badge>
            ) : null}
          </div>

          {nominees.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sand-200 bg-white/70 py-10 px-4 text-center">
              <p className="font-display text-lg font-semibold text-espresso-900">
                Opciones próximamente
              </p>
              <p className="mt-1 text-xs text-taupe-600">
                El administrador aún está registrando las opciones para esta categoría.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {nominees.map((nominee, idx) => {
                const isUserChoice = existingVote?.nomineeId === nominee.id;
                return (
                  <div
                    key={nominee.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-sand-200 bg-white/85 p-3.5"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100">
                      {nominee.photoUrl ? (
                        <img
                          src={nominee.photoUrl}
                          alt={nominee.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold-300/45 to-sand-100 font-display text-base font-bold text-espresso-900">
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
                      {isUserChoice ? (
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-palm-500">
                          <CheckCircle2 className="h-3 w-3" />
                          Tu voto
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-col items-center justify-between gap-3 border-t border-sand-200 pt-4 sm:flex-row">
            <p className="text-xs text-taupe-600">
              Para emitir tu voto, pulsa el botón <strong className="text-espresso-900">VOTAR</strong>{' '}
              en la parte superior.
            </p>
            <Button variant="secondary" size="sm" onClick={closePreviewModal}>
              Cerrar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

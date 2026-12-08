import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Sparkles, Vote as VoteIcon } from 'lucide-react';
import { isFirebaseConfigured } from '@/lib/firebase';
import { useUiStore } from '@/stores/useUiStore';
import { useRealtimeCategories } from '@/features/voting/hooks/useRealtimeCategories';
import { useRealtimeNominees } from '@/features/voting/hooks/useRealtimeNominees';
import { useRealtimeWinners } from '@/features/voting/hooks/useRealtimeWinners';
import { useUserVotes } from '@/features/voting/hooks/useUserVotes';
import { seedDefaultCategories } from '@/features/voting/services/voting.service';
import { ChristmasTree } from '@/features/tree/components/ChristmasTree';
import { HonorRollSection } from '@/features/tree/components/HonorRollSection';
import { CategoryPreviewModal } from '@/features/tree/components/CategoryPreviewModal';
import { VotingModal } from '@/features/voting/components/VotingModal';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { MAX_CATEGORIES } from '@/types/awards.types';

export function HomePage() {
  const activeVotingCategoryId = useUiStore((s) => s.activeVotingCategoryId);
  const previewCategoryId = useUiStore((s) => s.previewCategoryId);
  const openVotingModal = useUiStore((s) => s.openVotingModal);
  const openPreviewModal = useUiStore((s) => s.openPreviewModal);
  const hasAttemptedSeedRef = useRef(false);

  const { categories, isLoading: loadingCategories } = useRealtimeCategories();
  const { nominees, nomineesByCategory, isLoading: loadingNominees } = useRealtimeNominees();
  const { voterId, votesByCategoryId } = useUserVotes();

  const isDataReady = !loadingCategories && !loadingNominees;

  // Idempotently populate the 23 official categories on first launch if Firestore is empty
  useEffect(() => {
    if (!isFirebaseConfigured || loadingCategories || categories.length > 0) return;
    if (hasAttemptedSeedRef.current) return;
    hasAttemptedSeedRef.current = true;
    void seedDefaultCategories(false).catch(() => {
      // Silently ignore if offline or already seeded concurrently
    });
  }, [categories.length, loadingCategories]);

  const { winnersByCategoryId, latestRevealedCategoryId } = useRealtimeWinners({
    categories,
    nominees,
    isReady: isDataReady,
    celebrateReveals: true,
  });

  const handleOpenVotingCarousel = () => {
    const firstCategory = categories[0];
    if (firstCategory) {
      openVotingModal(firstCategory.id);
    }
  };

  const previewCategory = previewCategoryId
    ? (categories.find((c) => c.id === previewCategoryId) ?? null)
    : null;
  const previewNominees = previewCategory ? (nomineesByCategory.get(previewCategory.id) ?? []) : [];
  const previewVote = previewCategory ? votesByCategoryId.get(previewCategory.id) : undefined;
  const previewWinner = previewCategory ? winnersByCategoryId.get(previewCategory.id) : undefined;

  const isAnyModalOpen = Boolean(activeVotingCategoryId || previewCategoryId);

  return (
    <main className="pb-12">
      {!isFirebaseConfigured ? (
        <div className="mx-auto mt-6 max-w-4xl px-4">
          <div className="flex items-start gap-3 rounded-2xl border border-gold-600/45 bg-gold-300/35 p-4 text-xs text-espresso-900 backdrop-blur-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
            <div>
              <p className="font-semibold">Configuración de Firebase pendiente</p>
              <p className="mt-0.5 text-taupe-600">
                Configura tu archivo <code className="rounded bg-white/70 px-1 py-0.5">.env</code>{' '}
                con las credenciales de Firebase para activar la sincronización en tiempo real.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Gala Hero Section + Primary VOTAR CTA */}
      <section className="mx-auto max-w-4xl px-4 pt-8 text-center sm:px-6 sm:pt-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 rounded-full border border-gold-500/45 bg-white/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-espresso-900 shadow-sm backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold-600" />
          Edición Especial · Navidad en la Playa
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="mt-4 font-display text-3xl font-bold tracking-tight text-espresso-900 sm:text-5xl md:text-6xl"
        >
          Elige a las estrellas de{' '}
          <span className="gold-text-gradient italic">MexicoFestivo 2026</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-taupe-600 sm:text-base"
        >
          Pulsa el botón <strong className="text-espresso-900">VOTAR</strong> para emitir tus votos
          en carrusel por las 23 categorías. También puedes tocar cualquier esfera del árbol para
          consultar sus opciones.
        </motion.p>

        {/* Primary VOTAR Button & Voter Progress */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.22 }}
          className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button
            variant="primary"
            size="lg"
            disabled={categories.length === 0}
            leftIcon={<VoteIcon className="h-5 w-5" />}
            onClick={handleOpenVotingCarousel}
            className="min-w-[210px] rounded-full bg-gold-metallic px-8 py-3.5 text-base font-bold tracking-wide text-espresso-900 shadow-gold-glow hover:scale-[1.03] hover:brightness-105"
          >
            VOTAR
          </Button>

          <div className="inline-flex items-center gap-2 rounded-full border border-palm-500/35 bg-white/80 px-4 py-2 text-xs font-semibold text-espresso-900 backdrop-blur-sm">
            <CheckCircle2 className="h-3.5 w-3.5 text-palm-500" />
            <span>
              Avance: <strong className="text-palm-500">{votesByCategoryId.size}</strong> /{' '}
              {categories.length || MAX_CATEGORIES} categorías
            </span>
          </div>
        </motion.div>
      </section>

      {/* Single Responsive 15-Ornament Christmas Tree (Gradual Staggered Rotation) */}
      <div className="mt-4 px-2 sm:px-6">
        {loadingCategories ? (
          <div className="flex min-h-[380px] items-center justify-center">
            <Spinner size="lg" label="Encendiendo el Árbol de Navidad..." />
          </div>
        ) : (
          <ChristmasTree
            categories={categories}
            nomineesByCategory={nomineesByCategory}
            votesByCategoryId={votesByCategoryId}
            winnersByCategoryId={winnersByCategoryId}
            latestRevealedCategoryId={latestRevealedCategoryId}
            isPaused={isAnyModalOpen}
            onPreviewCategory={openPreviewModal}
          />
        )}
      </div>

      {/* Cuadro de Honor — Ganadores 2026 */}
      <HonorRollSection
        categories={categories}
        winnersByCategoryId={winnersByCategoryId}
        latestRevealedCategoryId={latestRevealedCategoryId}
        onSelectCategory={openPreviewModal}
      />

      {/* Read-Only Sphere Options Preview Modal */}
      <CategoryPreviewModal
        category={previewCategory}
        nominees={previewNominees}
        existingVote={previewVote}
        winnerDisplay={previewWinner}
      />

      {/* Exclusive Voting Carousel Modal (opened ONLY via VOTAR button) */}
      <VotingModal
        categories={categories}
        nomineesByCategory={nomineesByCategory}
        voterId={voterId}
        votesByCategoryId={votesByCategoryId}
        winnersByCategoryId={winnersByCategoryId}
      />
    </main>
  );
}

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { isFirebaseConfigured } from '@/lib/firebase';
import { useUiStore } from '@/stores/useUiStore';
import { useRealtimeCategories } from '@/features/voting/hooks/useRealtimeCategories';
import { useRealtimeNominees } from '@/features/voting/hooks/useRealtimeNominees';
import { useRealtimeWinners } from '@/features/voting/hooks/useRealtimeWinners';
import { useUserVotes } from '@/features/voting/hooks/useUserVotes';
import { seedDefaultCategories } from '@/features/voting/services/voting.service';
import { ChristmasTree } from '@/features/tree/components/ChristmasTree';
import { HonorRollSection } from '@/features/tree/components/HonorRollSection';
import { VotingModal } from '@/features/voting/components/VotingModal';
import { Spinner } from '@/components/ui/Spinner';
import { MAX_CATEGORIES } from '@/types/awards.types';

export function HomePage() {
  const activeVotingCategoryId = useUiStore((s) => s.activeVotingCategoryId);
  const openVotingModal = useUiStore((s) => s.openVotingModal);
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

  const activeCategory = activeVotingCategoryId
    ? (categories.find((c) => c.id === activeVotingCategoryId) ?? null)
    : null;

  const activeNominees = activeCategory ? (nomineesByCategory.get(activeCategory.id) ?? []) : [];
  const activeVote = activeCategory ? votesByCategoryId.get(activeCategory.id) : undefined;
  const activeWinner = activeCategory ? winnersByCategoryId.get(activeCategory.id) : undefined;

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

      {/* Gala Hero Section */}
      <section className="mx-auto max-w-4xl px-4 pt-10 text-center sm:px-6 sm:pt-14">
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
          className="mt-5 font-display text-4xl font-bold tracking-tight text-espresso-900 sm:text-5xl md:text-6xl"
        >
          Elige a las estrellas de{' '}
          <span className="gold-text-gradient italic">MexicoFestivo 2026</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-taupe-600 sm:text-base"
        >
          Toca cualquiera de las 23 esferas doradas del árbol para votar al instante — sin registro
          ni contraseñas. Cada esfera revelará al ganador en vivo durante la gala.
        </motion.p>

        {/* Subtle Voter Progress Pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24 }}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-palm-500/35 bg-white/80 px-4 py-1.5 text-xs font-semibold text-espresso-900 backdrop-blur-sm"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-palm-500" />
          <span>
            Tu avance: <strong className="text-palm-500">{votesByCategoryId.size}</strong> /{' '}
            {MAX_CATEGORIES} categorías votadas
          </span>
        </motion.div>
      </section>

      {/* Interactive 23-Category Christmas Tree */}
      <div className="mt-4 px-4 sm:px-6">
        {loadingCategories ? (
          <div className="flex min-h-[420px] items-center justify-center">
            <Spinner size="lg" label="Encendiendo el Árbol de Navidad..." />
          </div>
        ) : (
          <ChristmasTree
            categories={categories}
            nomineesByCategory={nomineesByCategory}
            votesByCategoryId={votesByCategoryId}
            winnersByCategoryId={winnersByCategoryId}
            latestRevealedCategoryId={latestRevealedCategoryId}
            onSelectCategory={openVotingModal}
          />
        )}
      </div>

      {/* Cuadro de Honor — Ganadores 2026 */}
      <HonorRollSection
        categories={categories}
        winnersByCategoryId={winnersByCategoryId}
        latestRevealedCategoryId={latestRevealedCategoryId}
        onSelectCategory={openVotingModal}
      />

      {/* Instant Open Voting Modal */}
      <VotingModal
        category={activeCategory}
        nominees={activeNominees}
        voterId={voterId}
        existingVote={activeVote}
        winnerDisplay={activeWinner}
      />
    </main>
  );
}

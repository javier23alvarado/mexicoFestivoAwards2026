import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Layers, ShieldCheck, Users } from 'lucide-react';
import { useRealtimeCategories } from '@/features/voting/hooks/useRealtimeCategories';
import { useRealtimeNominees } from '@/features/voting/hooks/useRealtimeNominees';
import { useRealtimeVotes } from '@/features/admin/hooks/useRealtimeVotes';
import { AdminOverviewStats } from '@/features/admin/components/AdminOverviewStats';
import { CategoryManager } from '@/features/admin/components/CategoryManager';
import { NomineeManager } from '@/features/admin/components/NomineeManager';
import { LiveAnalyticsPanel } from '@/features/admin/components/LiveAnalyticsPanel';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';

type AdminTab = 'categories' | 'nominees' | 'analytics';

const ADMIN_TABS: ReadonlyArray<{
  id: AdminTab;
  label: string;
  icon: typeof Layers;
}> = [
  { id: 'categories', label: 'Categorías & Revelación', icon: Layers },
  { id: 'nominees', label: 'Nominados & Fotos', icon: Users },
  { id: 'analytics', label: 'Analítica en Vivo', icon: BarChart3 },
];

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('categories');

  const { categories, isLoading: loadingCategories } = useRealtimeCategories();
  const { nominees, nomineesByCategory, isLoading: loadingNominees } = useRealtimeNominees();
  const { totalVotes, uniqueVotersCount, analyticsByCategory } = useRealtimeVotes(
    categories,
    nomineesByCategory,
    true
  );

  const revealedCount = categories.filter((c) => c.isRevealed).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/45 bg-gold-300/30 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-espresso-900">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
            Centro de Control · Gala 2026
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-espresso-900 sm:text-4xl">
            Panel de Administración
          </h1>
          <p className="mt-1 text-sm text-taupe-600">
            Gestiona categorías, sube fotografías de nominados, monitorea votos privados en vivo y
            dispara las revelaciones oficiales.
          </p>
        </div>
      </div>

      {/* Live Overview KPIs */}
      <AdminOverviewStats
        categoriesCount={categories.length}
        nomineesCount={nominees.length}
        totalVotes={totalVotes}
        uniqueVotersCount={uniqueVotersCount}
        revealedCount={revealedCount}
      />

      {/* Animated Tabs */}
      <div className="mt-8 mb-6 flex flex-wrap gap-2 rounded-2xl border border-sand-200 bg-white/75 p-1.5 backdrop-blur-md">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
              }}
              className={cn(
                'relative flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors sm:flex-none sm:text-sm',
                isActive ? 'text-espresso-900' : 'text-taupe-600 hover:text-espresso-900'
              )}
            >
              {isActive ? (
                <motion.span
                  layoutId="admin-active-tab"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-gold-300/55 shadow-sm"
                />
              ) : null}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {loadingCategories || loadingNominees ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Spinner size="lg" label="Cargando datos de administración..." />
        </div>
      ) : activeTab === 'categories' ? (
        <CategoryManager
          categories={categories}
          nomineesByCategory={nomineesByCategory}
          analyticsByCategory={analyticsByCategory}
        />
      ) : activeTab === 'nominees' ? (
        <NomineeManager categories={categories} nomineesByCategory={nomineesByCategory} />
      ) : (
        <LiveAnalyticsPanel
          categories={categories}
          analyticsByCategory={analyticsByCategory}
          totalVotes={totalVotes}
        />
      )}
    </main>
  );
}

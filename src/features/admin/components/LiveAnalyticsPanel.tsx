import { motion } from 'framer-motion';
import { Activity, AlertTriangle, Crown } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatPercentage, getInitials } from '@/lib/utils';
import type { Category, CategoryAnalytics } from '@/types/awards.types';

interface LiveAnalyticsPanelProps {
  categories: Category[];
  analyticsByCategory: Map<string, CategoryAnalytics>;
  totalVotes: number;
}

export function LiveAnalyticsPanel({
  categories,
  analyticsByCategory,
  totalVotes,
}: LiveAnalyticsPanelProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-palm-500">
            <Activity className="h-3.5 w-3.5" />
            Conteo Privado en Tiempo Real
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-espresso-900">
            Analítica de Votaciones en Vivo
          </h2>
          <p className="text-xs text-taupe-600">
            Incluye tanto nominados registrados como propuestas escritas en texto libre, actualizado
            al instante.
          </p>
        </div>

        <div className="glass-card rounded-2xl px-4 py-2.5 text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-taupe-600">
            Votos registrados
          </p>
          <p className="font-display text-xl font-bold text-espresso-900">{totalVotes}</p>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center text-sm text-taupe-600">
          Carga las 23 categorías para monitorear las votaciones en vivo.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {categories.map((category) => {
            const analytics = analyticsByCategory.get(category.id);
            const tallies = analytics?.tallies ?? [];
            const catTotal = analytics?.totalVotes ?? 0;

            return (
              <div key={category.id} className="glass-card rounded-3xl p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-sand-200/80 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-taupe-600">
                      Esfera #{category.position}
                    </p>
                    <h3 className="font-display text-lg font-bold text-espresso-900">
                      {category.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {analytics?.hasTie ? (
                      <Badge variant="danger">
                        <AlertTriangle className="h-3 w-3" />
                        Empate
                      </Badge>
                    ) : null}
                    <Badge variant={category.isRevealed ? 'gold' : 'sand'}>
                      {catTotal} {catTotal === 1 ? 'voto' : 'votos'}
                    </Badge>
                  </div>
                </div>

                {tallies.length === 0 ? (
                  <p className="py-4 text-center text-xs text-taupe-600">
                    Sin nominados ni votos registrados aún.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {tallies.map((tally, index) => {
                      const isWinner = category.winnerId === tally.id;
                      const isLeading = index === 0 && tally.votes > 0;

                      return (
                        <div key={tally.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                              {tally.photoUrl ? (
                                <img
                                  src={tally.photoUrl}
                                  alt={tally.name}
                                  className="h-8 w-8 shrink-0 rounded-full border border-sand-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand-100 text-xs font-bold text-taupe-600">
                                  {getInitials(tally.name)}
                                </div>
                              )}
                              <span className="truncate text-sm font-semibold text-espresso-900">
                                {tally.name}
                              </span>
                              {tally.isCustomEntry ? (
                                <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[10px] font-medium text-taupe-600">
                                  Texto
                                </span>
                              ) : null}
                              {isWinner || isLeading ? (
                                <Crown className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                              ) : null}
                            </div>

                            <div className="shrink-0 text-right text-xs">
                              <span className="font-bold text-espresso-900">
                                {formatPercentage(tally.percentage)}
                              </span>
                              <span className="ml-1.5 text-taupe-600">({tally.votes})</span>
                            </div>
                          </div>

                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-sand-100">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, tally.percentage)}%` }}
                              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                              className={
                                isWinner || isLeading
                                  ? 'h-full rounded-full bg-gold-metallic'
                                  : 'h-full rounded-full bg-taupe-600/45'
                              }
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

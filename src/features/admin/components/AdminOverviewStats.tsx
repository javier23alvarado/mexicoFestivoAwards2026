import { Award, BarChart3, Layers, Users, Vote } from 'lucide-react';
import { MAX_CATEGORIES } from '@/types/awards.types';

interface AdminOverviewStatsProps {
  categoriesCount: number;
  nomineesCount: number;
  totalVotes: number;
  uniqueVotersCount: number;
  revealedCount: number;
}

export function AdminOverviewStats({
  categoriesCount,
  nomineesCount,
  totalVotes,
  uniqueVotersCount,
  revealedCount,
}: AdminOverviewStatsProps) {
  const stats = [
    {
      label: 'Categorías',
      value: `${categoriesCount} / ${MAX_CATEGORIES}`,
      icon: Layers,
      accent: 'text-gold-600 bg-gold-300/35',
    },
    {
      label: 'Nominados',
      value: String(nomineesCount),
      icon: Users,
      accent: 'text-espresso-900 bg-sand-200/60',
    },
    {
      label: 'Votos Totales',
      value: String(totalVotes),
      icon: Vote,
      accent: 'text-palm-500 bg-palm-500/15',
    },
    {
      label: 'Votantes Únicos',
      value: String(uniqueVotersCount),
      icon: BarChart3,
      accent: 'text-taupe-600 bg-sand-100',
    },
    {
      label: 'Reveladas',
      value: `${revealedCount} / ${MAX_CATEGORIES}`,
      icon: Award,
      accent: 'text-gold-600 bg-gold-300/40',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-taupe-600">
                {stat.label}
              </span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${stat.accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-espresso-900">{stat.value}</p>
          </div>
        );
      })}
    </div>
  );
}

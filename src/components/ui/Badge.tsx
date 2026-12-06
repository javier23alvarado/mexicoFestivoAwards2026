import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'gold' | 'palm' | 'sand' | 'espresso' | 'danger';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  gold: 'bg-gold-300/45 text-espresso-900 border-gold-500/45',
  palm: 'bg-palm-500/15 text-palm-500 border-palm-500/35',
  sand: 'bg-sand-100 text-taupe-600 border-sand-200',
  espresso: 'bg-espresso-900 text-sand-50 border-espresso-900',
  danger: 'bg-red-100/80 text-red-800 border-red-300',
};

export function Badge({ variant = 'sand', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

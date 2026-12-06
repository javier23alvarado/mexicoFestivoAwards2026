import { cn } from '@/lib/utils';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const sizeMap = {
  sm: 'h-4 w-4 border-2',
  md: 'h-7 w-7 border-2',
  lg: 'h-11 w-11 border-[3px]',
};

export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  return (
    <div className={cn('inline-flex flex-col items-center justify-center gap-3', className)}>
      <div
        className={cn(
          'animate-spin rounded-full border-sand-200 border-t-gold-500',
          sizeMap[size]
        )}
        role="status"
        aria-label={label ?? 'Cargando'}
      />
      {label ? <span className="text-xs font-medium text-taupe-600">{label}</span> : null}
    </div>
  );
}

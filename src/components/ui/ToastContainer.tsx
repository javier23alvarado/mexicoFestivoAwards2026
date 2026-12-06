import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, Sparkles, X } from 'lucide-react';
import { useUiStore, type ToastVariant } from '@/stores/useUiStore';
import { cn } from '@/lib/utils';

const variantStyles: Record<ToastVariant, { container: string; icon: typeof Info }> = {
  success: {
    container: 'border-palm-500/40 bg-white/95 text-espresso-900',
    icon: CheckCircle2,
  },
  error: {
    container: 'border-red-300 bg-white/95 text-red-900',
    icon: AlertCircle,
  },
  info: {
    container: 'border-sand-200 bg-white/95 text-espresso-900',
    icon: Info,
  },
  gold: {
    container: 'border-gold-500/60 bg-sand-50/95 text-espresso-900 shadow-gold-subtle',
    icon: Sparkles,
  },
};

const iconColors: Record<ToastVariant, string> = {
  success: 'text-palm-500',
  error: 'text-red-600',
  info: 'text-taupe-600',
  gold: 'text-gold-600',
};

export function ToastContainer() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const style = variantStyles[toast.variant];
          const Icon = style.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 backdrop-blur-md shadow-gala',
                style.container
              )}
            >
              <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconColors[toast.variant])} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-xs text-taupe-600 leading-relaxed">
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => {
                  dismissToast(toast.id);
                }}
                aria-label="Descartar notificación"
                className="rounded-lg p-1 text-taupe-600 transition-colors hover:bg-sand-100 hover:text-espresso-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

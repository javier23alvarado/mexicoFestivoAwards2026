import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title ?? 'Ventana modal'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-espresso-900/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className={cn(
              'relative z-10 w-full max-h-[90vh] overflow-y-auto rounded-3xl',
              'bg-sand-50/95 backdrop-blur-xl border border-sand-200 shadow-gala',
              maxWidthClass
            )}
          >
            <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-sand-200/80 bg-sand-50/90 px-6 py-4 backdrop-blur-md">
              <div className="min-w-0">
                {title ? (
                  <h2 className="font-display text-xl font-semibold text-espresso-900 sm:text-2xl">
                    {title}
                  </h2>
                ) : null}
                {subtitle ? <p className="mt-0.5 text-sm text-taupe-600">{subtitle}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand-200 bg-white/70 text-taupe-600 transition-colors hover:border-gold-500 hover:text-espresso-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

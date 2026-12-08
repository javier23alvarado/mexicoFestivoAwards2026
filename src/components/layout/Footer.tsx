import { Link } from 'react-router-dom';
import { Lock, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-sand-200/80 bg-sand-100/60 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2 text-xs text-taupe-600">
          <Sparkles className="h-4 w-4 text-gold-600" />
          <span>
            <strong className="font-semibold text-espresso-900">
              MexicoFestivo Awards 2026
            </strong>{' '}
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs text-taupe-600">
          <a
            href="https://www.linkedin.com/in/javier-alvarado-72402621a/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-taupe-600 transition-colors hover:text-gold-600 hover:underline"
          >
            Created by Javier Alvarado
          </a>
          <span aria-hidden="true">·</span>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 font-medium text-taupe-600 transition-colors hover:text-gold-600"
          >
            <Lock className="h-3 w-3" />
            <span>Administración</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
